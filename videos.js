// ═══════════════════════════════════════════════════════════════════════════════
//  LISTE DES FORMATIONS  —  the only file you need to edit to add a training video
// ═══════════════════════════════════════════════════════════════════════════════
//
//  HOW TO ADD A NEW TRAINING
//  1. Put the cover image in   formations/images/   (e.g. images/sterilisation.jpg)
//  2. Put the French PDF in    formations/pdf/      (e.g. pdf/sterilisation.pdf)
//     – or paste a Google Drive link instead (see "transcription" below)
//  3. Copy one { ... } block below, paste it where you want it in the list,
//     and fill in the fields. The ORDER of the blocks is the order on the site.
//  4. Commit and push. Open pages pick up the change on their own (updater.js).
//
//  FIELDS
//  id            Short unique name, no spaces or accents (used in the link:
//                hopital.hpcagbelouve.com/formations/#sterilisation).
//                Don't change it after sharing a link, or the old link breaks.
//  titre         Title shown at the top of the page and in the menu.
//  image         Path inside formations/ (images/x.jpg) or a full https:// URL.
//                Leave '' for no image.
//  introduction  Text. Leave a blank line between paragraphs.
//  youtube       Any YouTube link (youtu.be/…, watch?v=…, shorts/…) or the 11-character ID.
//  transcription Path to a PDF (pdf/x.pdf) or a Google Drive link to the PDF.
//                Leave '' if the transcription isn't ready yet.
//  pourquoi      Text for "Pourquoi cette formation est essentielle :".
//                Lines that start with "- " become a bullet list.
//
//  TEXT TIPS
//  • Text fields use backticks ` ` so they can span several lines.
//  • Don't type a backtick ` inside the text itself (it ends the text early).
//  • Wrap words in **double stars** to make them bold.
//  • After each closing  }  put a comma, except after the last one (a trailing
//    comma is harmless too).
// ═══════════════════════════════════════════════════════════════════════════════

var VIDEOS = [

  {
    id: 'reanimation-neonatale',
    titre: 'Réanimation Néonatale',
    image: 'formations/images/reanimation-neonatale.png',
    introduction: `Un guide visuel étape par étape conçu pour accompagner le personnel soignant dans les gestes d’urgence vitale dès les premières minutes du nouveau-né.

Retrouvez dans ce module vidéo la démonstration clinique des protocoles essentiels : évaluation de la fréquence cardiaque, reconnaissance des signes de détresse et prise en charge rapide par ventilation en pression positive (BAVU).

Projet réalisé par l’Université Creighton en partenariat avec Global Partners in Hope.`,
    youtube: 'https://www.youtube.com/watch?v=fr8q3a5me6E',
    transcription: 'formations/pdf/Reanimation-Neonatale.pdf',
    pourquoi: `Les premières minutes suivant la naissance, souvent appelées la « minute d’or », sont cruciales pour la survie et le développement à long terme du nouveau-né. Lors d’une détresse respiratoire, une évaluation rapide de la fréquence cardiaque et l’application immédiate d’une ventilation en pression positive adéquate peuvent prévenir des séquelles neurologiques irréversibles, voire sauver une vie. Ce module permet d’uniformiser les pratiques cliniques, de renforcer les réflexes des équipes soignantes et de garantir une prise en charge d’urgence standardisée, précise et humaine dans chaque maternité.`
  },

  {
    id: 'exemple-deuxieme-formation',
    titre: 'Exemple — deuxième formation',
    image: '',
    introduction: `Remplacez ce bloc par votre deuxième vidéo, ou supprimez-le.`,
    youtube: '',
    transcription: '',
    pourquoi: `- Premier point.
- Deuxième point.`
  }

];
