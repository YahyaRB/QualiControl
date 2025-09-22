package rb.richebois.AppQualite.service;

import rb.richebois.AppQualite.Dtos.MoyenneAnnuelleDTO;
import rb.richebois.AppQualite.Dtos.ServiceMoyenneMoisDTO;

import java.util.List;

public interface StatistiqueService {

    public List<ServiceMoyenneMoisDTO> getMoyennesMensuellesParService();
    public List<MoyenneAnnuelleDTO> getMoyennesAnnueles();
    public Double getMoyenneGlobale() ;
    public long countAllDetailIndicateur(int currentYear);
    public long countAllIndicateurs();
    public long countAllServices();
}
