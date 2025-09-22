package rb.richebois.AppQualite.Dtos;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class MoyenneAnnuelleDTO {
    private int annee;
    private double moyenne;

    public MoyenneAnnuelleDTO(int annee, double moyenne) {
        this.annee = annee;
        this.moyenne = moyenne;
    }

}
