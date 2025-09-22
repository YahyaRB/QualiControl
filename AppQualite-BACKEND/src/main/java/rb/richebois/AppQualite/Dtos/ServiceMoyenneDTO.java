package rb.richebois.AppQualite.Dtos;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class ServiceMoyenneDTO{
    private String libelle;
    private double moyenne;
}
