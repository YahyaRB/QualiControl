package rb.richebois.AppQualite.service;

import rb.richebois.AppQualite.Dtos.ServiceMoyenneDTO;
import rb.richebois.AppQualite.entity.Service;

import java.util.List;

public interface ServService {

   public Service findById(long id);
   public List<Service> findAll() ;
   public Service saveService(Service service);
   public Service updateService(Service service,long id);
   public  void deleteService(long id);
   public Service findByLibelle(String libelle);
   public boolean existByLibelle(String libelle);
   public List<ServiceMoyenneDTO> getServicesAvecMoyenneIndicateurs();
   public List<ServiceMoyenneDTO> getServicesAvecMoyenneAvecAnneeIndicateurs(int annee);

}
