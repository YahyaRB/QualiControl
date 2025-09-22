package rb.richebois.AppQualite.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import rb.richebois.AppQualite.entity.Service;

import java.util.List;

public interface ServiceRepository extends JpaRepository<Service,Long> {
    List<Service> findAllByOrderByIdDesc();
    Service findByLibelle(String libelle);

    boolean existsByLibelle(String libelle);
    @Query("SELECT COUNT(s) FROM Service s")
    long countAllServices();
    Service findByLibelleIgnoreCase(String libelle);

}
