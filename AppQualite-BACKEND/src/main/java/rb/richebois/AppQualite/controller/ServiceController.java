package rb.richebois.AppQualite.controller;

import lombok.AllArgsConstructor;
import org.springframework.web.bind.annotation.*;
import rb.richebois.AppQualite.Dtos.ServiceMoyenneDTO;
import rb.richebois.AppQualite.entity.Service;
import rb.richebois.AppQualite.service.ServService;
import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@AllArgsConstructor
@RestController
@RequestMapping("/api/service")
public class ServiceController {
    private ServService serviceService;

    /*    @PreAuthorize("hasAnyAuthority('admin')")*/
    @PostMapping("/add")
    public Service Addservicer(@RequestBody Service service){

        return  serviceService.saveService(service);
    }
    @GetMapping("/getAll")
    public List<Service> getAllservices(){
        return serviceService.findAll();
    }

    @GetMapping("/serviceById/{id}")
    /*  @PreAuthorize("hasAnyAuthority('admin')")*/
    public Service getserviceById(@PathVariable int id) {
        return serviceService.findById(id);
    }


    /*    @PreAuthorize("hasAnyAuthority('admin')")*/
    @PutMapping("/update/{id}")
    public Service updateservice(@PathVariable("id") int id,@RequestBody Service service){

        return  serviceService.updateService(service,id);
    }

    /*    @PreAuthorize("hasAnyAuthority('admin')")*/
    @DeleteMapping("/delete/{id}")
    /*  @PreAuthorize("hasAnyAuthority('admin')")*/
    public void deleteservice(@PathVariable("id") int id){
        serviceService.deleteService(id);

    }
    @GetMapping("/serviceByUserName/{name}")
    public Service getserviceByUserLibelle(@PathVariable String name){
        return serviceService.findByLibelle(name);
    }

    @GetMapping("/existeByLibelle/{libelle}")
    public boolean existeByUsername(@PathVariable String libelle){
        return serviceService.existByLibelle(libelle);
    }

    @GetMapping("/moyennes")
    public List<ServiceMoyenneDTO> getMoyennesParService() {
        return serviceService.getServicesAvecMoyenneIndicateurs();
    }
    @GetMapping("/moyennes/{annee}")
    public List<ServiceMoyenneDTO> getMoyennesParServiceParAnnee(@PathVariable int annee) {
        return serviceService.getServicesAvecMoyenneIndicateurs();
    }

}


