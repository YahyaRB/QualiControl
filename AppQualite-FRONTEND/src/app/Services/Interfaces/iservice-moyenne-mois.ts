export interface IServiceMoyenneMois {
    serviceLibelle: string;
    annee:number;
    mois: number;         // 1 = janvier, 2 = février, etc.
    moyenne: number;      // valeur de la bulle (z)
}
