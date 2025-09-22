import {Iservice} from "./iservice";

export interface Iindicateur {
   id:number;
   libelle:string;
   axe:number;
  // noinspection SpellCheckingInspection
   type_calcul:string;
  // noinspection SpellCheckingInspection
   periodicite:string;
  // noinspection SpellCheckingInspection
   objectif: string;
  // noinspection SpellCheckingInspection
  valeurCible: string;
  // noinspection SpellCheckingInspection
   formule_calcul:string;
  // noinspection SpellCheckingInspection
   responsable_calcul:string;
   service:Iservice;
}
