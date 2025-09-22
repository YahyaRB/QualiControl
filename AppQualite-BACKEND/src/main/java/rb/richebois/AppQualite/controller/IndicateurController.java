package rb.richebois.AppQualite.controller;

import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import rb.richebois.AppQualite.entity.Indicateur;
import rb.richebois.AppQualite.entity.Service;
import rb.richebois.AppQualite.entity.ValeursIndicateur;
import rb.richebois.AppQualite.repository.DetailIndicateurRepository;
import rb.richebois.AppQualite.repository.ValeursIndicateurRepository;
import rb.richebois.AppQualite.service.IndicateurService;
import rb.richebois.AppQualite.service.ServService;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@CrossOrigin(origins = "*", maxAge = 3600)
@AllArgsConstructor
@RestController
@RequestMapping("/api/indicateur")
public class IndicateurController {
    private ValeursIndicateurRepository valeursIndicateurRepository;
    private DetailIndicateurRepository detailIndicateurRepository;
    private IndicateurService indicateurService;
    private ServService servService;

    /*    @PreAuthorize("hasAnyAuthority('admin')")*/
    @PostMapping("/add")
    public Indicateur AddIndicateurr(@RequestBody Indicateur indicateur){

        return  indicateurService.save(indicateur);
    }
    @GetMapping("/getAll")
    public List<Indicateur> getAllIndicateurs(){
        return indicateurService.findAll();
    }

    @GetMapping("/searchById/{id}")
    /*  @PreAuthorize("hasAnyAuthority('admin')")*/
    public Indicateur getIndicateurById(@PathVariable int id) {
        return indicateurService.findById(id);
    }


    /*    @PreAuthorize("hasAnyAuthority('admin')")*/
    @PutMapping("/update/{id}")
    public Indicateur updateIndicateur(@PathVariable("id") int id,@RequestBody Indicateur indicateur){

        return  indicateurService.update(indicateur,id);
    }

    /*    @PreAuthorize("hasAnyAuthority('admin')")*/
    @DeleteMapping("/delete/{id}")
    /*  @PreAuthorize("hasAnyAuthority('admin')")*/
    public void deleteIndicateur(@PathVariable("id") int id){
        indicateurService.delete(id);

    }
    @GetMapping("/IndicateurByUserName/{name}")
    public Indicateur getIndicateurByUserLibelle(@PathVariable String name){
        return indicateurService.findByLibelle(name);
    }

    @GetMapping("/existeByLibelle/{libelle}")
    public boolean existeByUsername(@PathVariable String libelle){
        return indicateurService.existByLibelle(libelle);
    }

    @GetMapping("/exists-update")
    public boolean exists(@RequestParam String libelle,
                          @RequestParam Long serviceId,
                          @RequestParam Long excludeId) {
        return indicateurService.libelleExisteDeja(libelle, serviceId, excludeId);
    }
    @GetMapping("/exists-create")
    public boolean existePourCreation(@RequestParam String libelle,
                                      @RequestParam Long serviceId) {
        return indicateurService.libelleExistePourService(libelle, serviceId);
    }
    @GetMapping("/findByService/{serviceId}")
    public List<Indicateur> findByService(@PathVariable Long serviceId) {
        Service service=servService.findById(serviceId);
        return indicateurService.findByService(service);
    }
    @GetMapping("/has-indicateurs/{id}")
    public ResponseEntity<Boolean> hasIndicateurs(@PathVariable Long id) {
        boolean has = indicateurService.hasIndicateursForService(id);
        return ResponseEntity.ok(has);
    }
    @GetMapping("/by-annee/{annee}")
    public ResponseEntity<List<Indicateur>> getIndicateursParAnnee(@PathVariable int annee) {
        List<Indicateur> indicateurs = indicateurService.findIndicateursExistantsPourAnnee(annee);
        return ResponseEntity.ok(indicateurs);
    }





}

