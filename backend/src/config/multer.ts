import { Request } from 'express';
//multer c'est pour gérer les fichiers téléchargés à partir de formulaire
const multer = require('multer') ;
//va nous fournit des utilitaires pour travailler avec les chemins de fichiers et de répertoires.
const path = require('path') ;
 //on déclare un objet MIME_TYPES dans lequel on va associe les types MIME des fichiers
 // à leurs extensions correspondantes.
const MIME_TYPES: { [key: string]: string } = {
  'image/jpg': 'jpg',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'application/pdf': 'pdf',
  'application/msword': 'doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
};
//on crée un objet de stockage pour multer. ..  ..
//il va dire comment et où enregistrer les fichiers téléchargés sur le disque.
const storage = multer.diskStorage({
    // on spécifie la fonction qui sera utilisée pour déterminer le dossier de destination 
    //des fichiers téléchargés. La fonction prend la requête, le fichier et un callback en  
    //parametre et va définit le dossier de destination en utilisant path.join() pour
    // rejoindre le chemin de dossier spécifié avec le chemin relatif '../../upload'qu'on stocke dans destinationPath
  destination: (req: Request, file: Express.Multer.File, callback: (error: Error | null, destinationPath: string) => void) => {
    const destinationPath = path.join(__dirname, '../../uploads');
    callback(null, destinationPath);
  },
  //on specifie la fonction utilisée pour générer le nom de fichier unique pour chaque fichier téléchargé.
  // Elle prend la requête, le fichier et un callback en tant parametre, et génère un nom 
  //de fichier en remplaçant les espaces par des underscores dans le nom d'origine du fichier et en
  // ajoutant un horodatage pour le rendre unique.
  filename: (req: Request, file: Express.Multer.File, callback: (error: Error | null, filename: string) => void) => {
    const name = file.originalname.split(' ').join('_');
    const extension = MIME_TYPES[file.mimetype];
    callback(null, name + Date.now() + '.' + extension);
  }
});
//on crée un middleware multer pour stocker les fichiers téléchargés selon les règles définies dans l'objet
// storage, et permet de télécharger un seul fichier à la fois (avec la méthode .single()). 
//Ce middleware est ensuite exporté pour être utilisé dans d'autres parties de l'application. Le paramètre 'fichier'
// spécifie le nom du champ de formulaire HTML à utiliser pour télécharger le fichier(le name)
//on stock tout celà dans upload

//export const upload = multer({ storage: storage }).single('fichier');
export const upload = multer({
  storage: storage,
  limits: {
    fileSize: 1024 * 1024 * 115 // 115 Mo
  },
  //fileFilter: fileFilter
});
