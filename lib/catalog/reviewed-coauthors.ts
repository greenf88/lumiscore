import type { Locale } from '../i18n/config.ts';

// Additional public credits for Works whose catalog row has one primary author.
// Keep the bibliographic source and ISBN with each credit for review.
type ReviewedCoauthor = {
  workId?: string;
  primaryAuthor: string;
  isbn: string;
  name: string;
  slug: string;
  source: string;
  role?: 'editor';
};

export const REVIEWED_COAUTHORS: readonly ReviewedCoauthor[] = [
  // Exact editions in the catalog400 proposal. No production Work IDs assumed.
  {
    primaryAuthor: 'Erich Gamma', isbn: '9789043002172',
    name: 'Richard Helm', slug: 'richard-helm',
    source: 'https://www.informit.com/store/design-patterns-elements-of-reusable-object-oriented-9780201633610',
  },
  {
    primaryAuthor: 'Erich Gamma', isbn: '9789043002172',
    name: 'Ralph Johnson', slug: 'ralph-johnson',
    source: 'https://www.informit.com/store/design-patterns-elements-of-reusable-object-oriented-9780201633610',
  },
  {
    primaryAuthor: 'Erich Gamma', isbn: '9789043002172',
    name: 'John Vlissides', slug: 'john-vlissides',
    source: 'https://www.informit.com/store/design-patterns-elements-of-reusable-object-oriented-9780201633610',
  },
  {
    primaryAuthor: 'Mary Ann Shaffer', isbn: '9780385340991',
    name: 'Annie Barrows', slug: 'annie-barrows',
    source: 'https://www.penguinrandomhouse.com/books/164594/the-guernsey-literary-and-potato-peel-pie-society-by-mary-ann-shaffer-and-annie-barrows/',
  },
  {
    primaryAuthor: 'Hans Rosling', isbn: '9781473637467',
    name: 'Ola Rosling', slug: 'ola-rosling',
    source: 'https://us.macmillan.com/books/9781250107817/factfulness/',
  },
  {
    primaryAuthor: 'Hans Rosling', isbn: '9781473637467',
    name: 'Anna Rosling Rönnlund', slug: 'anna-rosling-ronnlund',
    source: 'https://us.macmillan.com/books/9781250107817/factfulness/',
  },
  {
    primaryAuthor: 'Aziz Ansari', isbn: '9781594206276',
    name: 'Eric Klinenberg', slug: 'eric-klinenberg',
    source: 'https://www.penguinrandomhouse.com/books/317123/modern-romance-by-aziz-ansari-with-eric-klinenberg/',
  },
  {
    primaryAuthor: 'Thomas J. Stanley', isbn: '9780743420372',
    name: 'William D. Danko', slug: 'william-d-danko',
    source: 'https://www.simonandschuster.com/books/The-Millionaire-Next-Door/Thomas-J-Stanley/9781589795471',
  },
  {
    primaryAuthor: 'Jan Terlouw', isbn: '9789046805817',
    name: 'Sanne Terlouw', slug: 'sanne-terlouw',
    source: 'https://rozet.nl/catalogus/752937/',
  },
  {
    primaryAuthor: 'Jan Terlouw', isbn: '9789046809679',
    name: 'Sanne Terlouw', slug: 'sanne-terlouw',
    source: 'https://metadata.isbn.nl/75767/hellehonden.html',
  },
  {
    primaryAuthor: 'Jan Terlouw', isbn: '9789046805626',
    name: 'Sanne Terlouw', slug: 'sanne-terlouw',
    source: 'https://rozet.nl/catalogus/743480/',
  },
  {
    primaryAuthor: 'Christien Brinkgreve', isbn: '9789462983861',
    name: 'Sanne Bloemink', slug: 'sanne-bloemink',
    source: 'https://metadata.isbn.nl/861879/weten-vraagt-meer-dan-meten.html',
  },
  {
    primaryAuthor: 'Christien Brinkgreve', isbn: '9789462983861',
    name: 'Eric Koenen', slug: 'eric-koenen',
    source: 'https://metadata.isbn.nl/861879/weten-vraagt-meer-dan-meten.html',
  },
  {
    primaryAuthor: 'Christien Brinkgreve', isbn: '9789492538727',
    name: 'Eric Koenen', slug: 'eric-koenen', role: 'editor',
    source: 'https://metadata.isbn.nl/1299659/taalkracht.html',
  },
  {
    primaryAuthor: 'Christien Brinkgreve', isbn: '9789492538727',
    name: 'Sanne Bloemink', slug: 'sanne-bloemink', role: 'editor',
    source: 'https://metadata.isbn.nl/1299659/taalkracht.html',
  },
  {
    primaryAuthor: 'Christien Brinkgreve', isbn: '9789024418596',
    name: 'Eric Koenen', slug: 'eric-koenen',
    source: 'https://www.boom.nl/management/leiderschap/100-6102_De-winst-van-verschil',
  },
  {
    primaryAuthor: 'Richard H. Thaler', isbn: '9780143137009',
    name: 'Cass R. Sunstein', slug: 'cass-r-sunstein',
    source: 'https://www.penguinrandomhouse.com/books/690485/nudge-by-richard-h-thaler-and-cass-r-sunstein/',
  },
  {
    primaryAuthor: 'Neal Stephenson', isbn: '9780008132569',
    name: 'Nicole Galland', slug: 'nicole-galland',
    source: 'https://www.boroughpress.co.uk/products/the-rise-and-fall-of-dodo-the-rise-and-fall-of-dodo-book-1-neal-stephensonnicole-galland-9780008132569/',
  },
  {
    primaryAuthor: 'David Eddings', isbn: '9780345403957',
    name: 'Leigh Eddings', slug: 'leigh-eddings',
    source: 'https://www.penguinrandomhouse.com/books/44928/belgarath-the-sorcerer-by-david-eddings-leigh-eddings/',
  },
  {
    primaryAuthor: 'Gene Kim', isbn: '9781942788294',
    name: 'Kevin Behr', slug: 'kevin-behr',
    source: 'https://itrevolution.com/product/the-phoenix-project/',
  },
  {
    primaryAuthor: 'Gene Kim', isbn: '9781942788294',
    name: 'George Spafford', slug: 'george-spafford',
    source: 'https://itrevolution.com/product/the-phoenix-project/',
  },
  {
    primaryAuthor: 'P. C. Cast', isbn: '9789022558959',
    name: 'Kristin Cast', slug: 'kristin-cast',
    source: 'https://us.macmillan.com/books/9781427295125/marked/',
  },
  {
    primaryAuthor: 'Raymond E. Feist', isbn: '9789029057455',
    name: 'Janny Wurts', slug: 'janny-wurts',
    source: 'https://www.paravia.com/JannyWurts/books/empire-01-daughter.php',
  },
  {
    primaryAuthor: 'William Gibson', isbn: '9780553294613',
    name: 'Bruce Sterling', slug: 'bruce-sterling',
    source: 'https://www.hachette.co.uk/titles/william-gibson/the-difference-engine/9780575099401/',
  },
  {
    primaryAuthor: 'John Green', isbn: '9780141346113',
    name: 'David Levithan', slug: 'david-levithan',
    source: 'https://www.penguin.co.uk/books/188466/will-grayson-will-grayson-by-john-green-and-david-levithan/9780141346113',
  },
  {
    primaryAuthor: 'Ronald Giphart', isbn: '9781472139702',
    name: 'Mark van Vugt', slug: 'mark-van-vugt',
    source: 'https://www.hachette.co.uk/titles/ronald-giphart-2/mismatch/9781472139702/',
  },
  {
    workId: '10473', primaryAuthor: 'Thomas van Grinsven', isbn: '9789030511731',
    name: 'Rutger Vink', slug: 'rutger-vink',
    source: 'https://metadata.isbn.nl/2095854/de-avonturen-van-rutger-thomas-en-paco.html',
  },
  {
    workId: '10474', primaryAuthor: 'Mark Haayema', isbn: '9789062228386',
    name: 'Mick Schellens', slug: 'mick-schellens',
    source: 'https://singeluitgeverijen.nl/volt/boek/ollie-moos-opgeruimd-staat-netjes/',
  },
  {
    primaryAuthor: 'M.J. Arlidge', isbn: '9789049213343',
    name: 'Alex Khan', slug: 'alex-khan',
    source: 'https://www.lannoo.com/nl-be/thrillers-spanning/haar-laatste-adem-9789049213343',
  },
  {
    primaryAuthor: 'Paul R. Daugherty', isbn: '9781633693869',
    name: 'H. James Wilson', slug: 'h-james-wilson',
    source: 'https://books.google.com/books?id=SpECtAEACAAJ',
  },
  ...[
  {
    "primaryAuthor": "Robert A. Baron",
    "isbn": "9780721615660",
    "name": "Donn Erwin Byrne",
    "slug": "donn-erwin-byrne",
    "source": "https://books.google.com/books?vid=ISBN9780721615660&hl=en"
  },
  {
    "primaryAuthor": "Robert A. Baron",
    "isbn": "9780721615660",
    "name": "Barry H. Kantowitz",
    "slug": "barry-h-kantowitz",
    "source": "https://books.google.com/books?vid=ISBN9780721615660&hl=en"
  },
  {
    "primaryAuthor": "Adam Gazzaley",
    "isbn": "9780262034944",
    "name": "Larry D. Rosen",
    "slug": "larry-d-rosen",
    "source": "https://books.google.com/books?vid=ISBN9780262034944&hl=en"
  },
  {
    "primaryAuthor": "Brad Feld",
    "isbn": "9781119259756",
    "name": "Jason Mendelson",
    "slug": "jason-mendelson",
    "source": "https://books.google.com/books?vid=ISBN9781119259756&hl=en"
  },
  {
    "primaryAuthor": "Richard Meran Barsam",
    "isbn": "9780393644999",
    "name": "Dave Monahan",
    "slug": "dave-monahan",
    "source": "https://books.google.com/books?vid=ISBN9780393644999&hl=en"
  },
  {
    "primaryAuthor": "Gene Kim",
    "isbn": "9781942788003",
    "name": "Patrick Debois",
    "slug": "patrick-debois",
    "source": "https://books.google.com/books?vid=ISBN9781942788003&hl=en"
  },
  {
    "primaryAuthor": "Gene Kim",
    "isbn": "9781942788003",
    "name": "John Willis",
    "slug": "john-willis",
    "source": "https://books.google.com/books?vid=ISBN9781942788003&hl=en"
  },
  {
    "primaryAuthor": "Gene Kim",
    "isbn": "9781942788003",
    "name": "Jez Humble",
    "slug": "jez-humble",
    "source": "https://books.google.com/books?vid=ISBN9781942788003&hl=en"
  },
  {
    "primaryAuthor": "Kevin De Bruyne",
    "isbn": "9789089314826",
    "name": "Raoul De Groote",
    "slug": "raoul-de-groote",
    "source": "https://books.google.com/books?vid=ISBN9789089314826&hl=en"
  },
  {
    "primaryAuthor": "Theo IJzermans",
    "isbn": "9789070512125",
    "name": "Coen Dirkx",
    "slug": "coen-dirkx",
    "source": "https://www.bibliotheek.nl/catalogus/titel.427630282.html/beren-op-de-weg--spinsels-in-je-hoofd/"
  },
  {
    "primaryAuthor": "Henk Smeets",
    "isbn": "9789074352161",
    "name": "Corzas Nanuruw",
    "slug": "corzas-nanuruw",
    "source": "https://tseg.nl/article/view/7622"
  },
  {
    "primaryAuthor": "Ajay Agrawal",
    "isbn": "9781633695672",
    "name": "Joshua Gans",
    "slug": "joshua-gans",
    "source": "https://books.google.com/books?vid=ISBN9781633695672&hl=en"
  },
  {
    "primaryAuthor": "Ajay Agrawal",
    "isbn": "9781633695672",
    "name": "Avi Goldfarb",
    "slug": "avi-goldfarb",
    "source": "https://books.google.com/books?vid=ISBN9781633695672&hl=en"
  },
  {
    "primaryAuthor": "Michael A. Seeds",
    "isbn": "9780538733533",
    "name": "Dana E. Backman",
    "slug": "dana-e-backman",
    "source": "https://books.google.com/books?vid=ISBN9780538733533&hl=en"
  },
  {
    "primaryAuthor": "Gerald Corey",
    "isbn": "9780534514402",
    "name": "Marianne Schneider Corey",
    "slug": "marianne-schneider-corey",
    "source": "https://books.google.com/books?vid=ISBN9780534514402&hl=en"
  },
  {
    "primaryAuthor": "Gerald Corey",
    "isbn": "9780534514402",
    "name": "Patrick Callanan",
    "slug": "patrick-callanan",
    "source": "https://books.google.com/books?vid=ISBN9780534514402&hl=en"
  },
  {
    "primaryAuthor": "Mee-Yan Cheung-Judge",
    "isbn": "9780749460945",
    "name": "Linda Holbeche",
    "slug": "linda-holbeche",
    "source": "https://books.google.com/books?vid=ISBN9780749460945&hl=en"
  },
  {
    "primaryAuthor": "Sally Winston",
    "isbn": "9781626254343",
    "name": "Martin N. Seif",
    "slug": "martin-n-seif",
    "source": "https://books.google.com/books?vid=ISBN9781626254343&hl=en"
  },
  {
    "primaryAuthor": "Yedidyah Langsam",
    "isbn": "9788120311770",
    "name": "Moshe J. Augenstein",
    "slug": "moshe-j-augenstein",
    "source": "https://opac.duls.du.ac.in/cgi-bin/koha/opac-detail.pl?biblionumber=27186"
  },
  {
    "primaryAuthor": "Yedidyah Langsam",
    "isbn": "9788120311770",
    "name": "Aaron M. Tenenbaum",
    "slug": "aaron-m-tenenbaum",
    "source": "https://opac.duls.du.ac.in/cgi-bin/koha/opac-detail.pl?biblionumber=27186"
  },
  {
    "primaryAuthor": "Robert E. Howard",
    "isbn": "9780441116713",
    "name": "L. Sprague de Camp",
    "slug": "l-sprague-de-camp",
    "source": "https://books.google.com/books?vid=ISBN9780441116713&hl=en"
  },
  {
    "primaryAuthor": "Robert E. Howard",
    "isbn": "9780441116713",
    "name": "Lin Carter",
    "slug": "lin-carter",
    "source": "https://books.google.com/books?vid=ISBN9780441116713&hl=en"
  },
  {
    "primaryAuthor": "Alexander Osterwalder",
    "isbn": "9781118968055",
    "name": "Yves Pigneur",
    "slug": "yves-pigneur",
    "source": "https://books.google.com/books?vid=ISBN9781118968055&hl=en"
  },
  {
    "primaryAuthor": "Alexander Osterwalder",
    "isbn": "9781118968055",
    "name": "Gregory Bernarda",
    "slug": "gregory-bernarda",
    "source": "https://books.google.com/books?vid=ISBN9781118968055&hl=en"
  },
  {
    "primaryAuthor": "Alexander Osterwalder",
    "isbn": "9781118968055",
    "name": "Alan Smith",
    "slug": "alan-smith",
    "source": "https://books.google.com/books?vid=ISBN9781118968055&hl=en"
  },
  {
    "primaryAuthor": "Richard G. Schroeder",
    "isbn": "9781118582794",
    "name": "Myrtle W. Clark",
    "slug": "myrtle-w-clark",
    "source": "https://books.google.com/books?vid=ISBN9781118582794&hl=en"
  },
  {
    "primaryAuthor": "Richard G. Schroeder",
    "isbn": "9781118582794",
    "name": "Jack M. Cathey",
    "slug": "jack-m-cathey",
    "source": "https://books.google.com/books?vid=ISBN9781118582794&hl=en"
  },
  {
    "primaryAuthor": "Robert H. Frank",
    "isbn": "9780072289626",
    "name": "Ben Bernanke",
    "slug": "ben-bernanke",
    "source": "https://books.google.com/books?vid=ISBN9780072289626&hl=en"
  },
  {
    "primaryAuthor": "Bob de Graaff",
    "isbn": "9789040084508",
    "name": "Elsbeth Locher-Scholten",
    "slug": "elsbeth-locher-scholten",
    "source": "https://books.google.com/books?vid=ISBN9789040084508&hl=en"
  },
  {
    "primaryAuthor": "Aravind Shenoy",
    "isbn": "9781484218532",
    "name": "Anirudh Prabhu",
    "slug": "anirudh-prabhu",
    "source": "https://books.google.com/books?vid=ISBN9781484218532&hl=en"
  },
  {
    "primaryAuthor": "Amarinder Singh",
    "isbn": "9789351941507",
    "name": "Tajindar Shergill",
    "slug": "tajindar-shergill",
    "source": "https://books.google.com/books?vid=ISBN9789351941507&hl=en"
  },
  {
    "primaryAuthor": "Barnabas Kindersley",
    "isbn": "9780789402011",
    "name": "Anabel Kindersley",
    "slug": "anabel-kindersley",
    "source": "https://books.google.com/books?vid=ISBN9780789402011&hl=en"
  },
  {
    "primaryAuthor": "J. Robert King",
    "isbn": "9780786953059",
    "name": "Jeff Grubb",
    "slug": "jeff-grubb",
    "source": "https://books.google.com/books?vid=ISBN9780786953059&hl=en"
  },
  {
    "primaryAuthor": "Terry Pratchett",
    "isbn": "9780552159845",
    "name": "Neil Gaiman",
    "slug": "neil-gaiman",
    "source": "https://books.google.com/books?vid=ISBN9780552159845&hl=en"
  },
  {
    "primaryAuthor": "Terry Pratchett",
    "isbn": "9789022586631",
    "name": "Neil Gaiman",
    "slug": "neil-gaiman",
    "source": "https://books.google.com/books?vid=ISBN9789022586631&hl=en"
  },
  {
    "primaryAuthor": "Bill Martin Jr.",
    "isbn": "9780671748944",
    "name": "John Archambault",
    "slug": "john-archambault",
    "source": "https://parents.simonandschuster.com/9798347119820"
  }
]
];

type WorkCreditIdentity = { workId?: string | null; isbn13?: string | null; author: string };

export function reviewedCoauthors(book: WorkCreditIdentity) {
  return REVIEWED_COAUTHORS.filter(credit =>
    credit.primaryAuthor === book.author
      && (credit.workId ? credit.workId === book.workId : credit.isbn === book.isbn13),
  );
}

/** Compatibility for callers that only need the first additional credit. */
export function reviewedCoauthor(book: WorkCreditIdentity) {
  return reviewedCoauthors(book).find(credit => credit.role !== 'editor');
}

// For reviewed edited collections, the catalog's primary person is also an editor.
export function bookCreditRole(book: WorkCreditIdentity) {
  return reviewedCoauthors(book).some(credit => credit.role === 'editor') ? 'editor' : 'author';
}

export function bookAuthorByline(book: WorkCreditIdentity, locale: Locale) {
  const names = [book.author, ...reviewedCoauthors(book).map(credit => credit.name)];
  if (names.length === 1) return book.author;
  return names.slice(0, -1).join(', ') + (locale === 'nl' ? ' en ' : ' and ') + names.at(-1);
}
