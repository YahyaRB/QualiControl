package rb.richebois.AppQualite.Dtos;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


@NoArgsConstructor
@Getter
@Setter
public class ServiceMoyenneMoisDTO {
    private String serviceLibelle;
    private Integer annee;
    private Integer mois;
    private Double moyenne;

    public ServiceMoyenneMoisDTO(String serviceLibelle,Integer annee, Integer mois, Double moyenne) {
        this.serviceLibelle = serviceLibelle;
        this.annee=annee;
        this.mois = mois;
        this.moyenne = moyenne;
    }

}
