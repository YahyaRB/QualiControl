import {Iindicateur} from "./iindicateur";

export interface Idetailindicateur {
  id?: number;
  annee:number;
  mois:number;
  // periode: string;
  valeur:number;
  donneesCalcule: string;
  createdBy?: string;
  createdDate?: string | Date;
  indicateur:Iindicateur;
}
