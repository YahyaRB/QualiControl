import {Irole} from "./irole";
import {Iservice} from "./iservice";


export interface Iuser {
  id : number;
  email : string;
  matricule : string;
  nom : string;
  password: string;
  prenom: string;
  session: string;
  username: string;
  roles: Irole[];
  service:Iservice;
}
