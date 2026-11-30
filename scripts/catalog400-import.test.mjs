import test from 'node:test';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { renderImport, renderRollback } from './catalog-release-sql.mjs';
const action = (relation, ref, key, after) => ({ relation, ref, key, before: null, after });
const plan = { summary: { target: 'hlvujbrmfdlrfxdjwsmb', batch: 'catalog400-local-child-contract' }, bindings: [], actions: [
  action('works', 'work', { native_identity_key: 'new work::existing author' }, { title: 'New work', author_id: 1, native_identity_key: 'new work::existing author', open_library_id: 'OL999999991W' }),
  action('editions', 'edition', { isbn_13: '9780241989524' }, { work_id: '@work', title: 'New work', language: 'eng', isbn_13: '9780241989524' }),
  action('catalog_work_descriptions', 'description', { work_id: '@work', language: 'en' }, { work_id: '@work', language: 'en', text: 'Local transaction fixture, not an accepted book description.' }),
  action('catalog_edition_metadata', 'cover', { edition_id: '@edition' }, { edition_id: '@edition', work_id: '@work', cover_url: 'https://covers.openlibrary.org/b/id/1-M.jpg' }),
  action('work_catalog_categories', 'category', { work_id: '@work', category_id: 'fiction_romance' }, { work_id: '@work', category_id: 'fiction_romance' }),
  action('catalog_work_title_aliases', 'alias', { work_id: '@work', title: 'Alternative title' }, { work_id: '@work', title: 'Alternative title' }),
] };
async function fixture() {
  const db = new PGlite();
  await db.exec(`create table authors(id bigserial primary key,name text);
    create table works(id bigserial primary key,title text,author_id bigint references authors,native_identity_key text unique,open_library_id text unique);
    create table editions(id bigserial primary key,work_id bigint references works,title text,language text,isbn_13 text unique,isbn_10 text,open_library_edition_id text unique);
    create table catalog_work_descriptions(work_id bigint references works,language text,text text,primary key(work_id,language));
    create table catalog_edition_metadata(edition_id bigint primary key references editions,work_id bigint references works,cover_url text);
    create table catalog_categories(id text primary key,label text);
    create table work_catalog_categories(work_id bigint references works,category_id text references catalog_categories,primary key(work_id,category_id));
    create table catalog_work_title_aliases(work_id bigint references works,title text,primary key(work_id,title));
    create table local_ratings(work_id bigint references works,score integer);
    create table local_progress(work_id bigint references works,state text);
    insert into authors(name) values('Existing author');
    insert into works(title,author_id,native_identity_key) values('Existing work',1,'existing');
    insert into catalog_categories values('fiction_romance','Existing shared taxonomy');
    insert into work_catalog_categories values(1,'fiction_romance');
    insert into catalog_work_title_aliases values(1,'Keep this alias');
    insert into local_ratings values(1,8); insert into local_progress values(1,'reading');`);
  return db;
}
const receipt = rows => rows.find(r => r.rows?.[0]?.receipt)?.rows[0].receipt;

test('one committed receipt covers new Work/edition/text/cover/category/alias; replay zero and guarded undo preserve shared data', async () => {
  const db = await fixture();
  try {
    const first = receipt(await db.exec(renderImport(plan, { indexed: true })));
    assert.equal(first.rows.length, 6);
    assert.equal(receipt(await db.exec(renderImport(plan, { indexed: true }))).rows.length, 0);
    const workId = first.rows.find(r => r.relation === 'works').after_row.id;
    await db.query("select set_config('lumiscore.catalog_release_receipt',$1,false)", [JSON.stringify(first)]);
    await db.query('insert into local_ratings values($1,9)', [workId]);
    await assert.rejects(db.exec(renderRollback(plan, { indexed: true })), /Later dependency/);
    await db.exec('rollback');
    assert.equal((await db.query('select count(*)::int n from works')).rows[0].n, 2);
    await db.query('delete from local_ratings where work_id=$1', [workId]);
    await db.exec("update catalog_edition_metadata set cover_url='later-reviewed-cover'");
    await assert.rejects(db.exec(renderRollback(plan, { indexed: true })), /Later legitimate change/);
    await db.exec('rollback');
    await db.query('update catalog_edition_metadata set cover_url=$1', [first.rows.find(r => r.relation === 'catalog_edition_metadata').after_row.cover_url]);
    await db.exec(renderRollback(plan, { indexed: true }));
    await db.exec(renderRollback(plan, { indexed: true }));
    assert.deepEqual((await db.query('select * from work_catalog_categories')).rows, [{ work_id: 1, category_id: 'fiction_romance' }]);
    assert.deepEqual((await db.query('select * from catalog_work_title_aliases')).rows, [{ work_id: 1, title: 'Keep this alias' }]);
    assert.deepEqual((await db.query('select * from local_ratings')).rows, [{ work_id: 1, score: 8 }]);
    assert.deepEqual((await db.query('select * from local_progress')).rows, [{ work_id: 1, state: 'reading' }]);
    assert.deepEqual((await db.query('select * from catalog_categories')).rows, [{ id: 'fiction_romance', label: 'Existing shared taxonomy' }]);
    assert.ok((await db.query('select last_value from works_id_seq')).rows[0].last_value >= 2);
  } finally { await db.close(); }
});

test('missing category rolls back the complete import; unknown relations and partial child identities are rejected', async () => {
  const db = await fixture();
  try {
    const wrong = structuredClone(plan);
    wrong.actions[4].key.category_id = wrong.actions[4].after.category_id = 'missing';
    await assert.rejects(db.exec(renderImport(wrong, { indexed: true })), /foreign key/);
    await db.exec('rollback');
    assert.equal((await db.query('select count(*)::int n from works')).rows[0].n, 1);
    assert.equal((await db.query('select count(*)::int n from editions')).rows[0].n, 0);
    const partial = structuredClone(plan); delete partial.actions[4].key.category_id;
    assert.throws(() => renderImport(partial, { indexed: true }), /Complete child primary key/);
    const bad = { ...plan, actions: [action('accounts', 'account', { id: 1 }, {})] };
    assert.throws(() => renderImport(bad), /Non-catalogue/);
    assert.throws(() => renderRollback(bad), /Non-catalogue/);
  } finally { await db.close(); }
});
