package rb.richebois.AppQualite.service;

import rb.richebois.AppQualite.entity.Indicateur;
import rb.richebois.AppQualite.entity.Service;

import java.util.List;

public interface IndicateurService {
    public Indicateur findById(long id);
    public List<Indicateur> findAll() ;
    public Indicateur save(Indicateur indicateur);
    public Indicateur update(Indicateur indicateur,long id);
    public  void delete(long id);
    public Indicateur findByLibelle(String libelle);
    public boolean existByLibelle(String libelle); public boolean libelleExisteDeja(String libelle, Long serviceId, Long idExclu);
    public boolean libelleExistePourService(String libelle, Long serviceId);
    public List<Indicateur> findByService(Service service);
    public boolean hasIndicateursForService(Long serviceId) ;
    List<Indicateur> findIndicateursExistantsPourAnnee(int annee);


}
