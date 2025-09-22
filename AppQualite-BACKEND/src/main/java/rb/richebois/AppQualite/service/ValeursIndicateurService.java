package rb.richebois.AppQualite.service;

import org.springframework.web.bind.annotation.RequestParam;
import rb.richebois.AppQualite.Dtos.ServiceMoyenneMoisDTO;
import rb.richebois.AppQualite.entity.Indicateur;
import rb.richebois.AppQualite.entity.Service;
import rb.richebois.AppQualite.entity.ValeursIndicateur;

import java.util.List;

public interface ValeursIndicateurService {
    public ValeursIndicateur findById(long id);
    public List<ValeursIndicateur> findAll() ;
    public ValeursIndicateur save(ValeursIndicateur indicateur);
    public ValeursIndicateur update(ValeursIndicateur indicateur,long id);
    public  void delete(long id);
    boolean existsByAnneeAndIndicateurId(int annee, Long indicateurId);
    public List<ValeursIndicateur> getByAnneeAndIndicateurs(int annee, List<Long> ids);




}
