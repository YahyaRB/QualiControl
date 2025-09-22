package rb.richebois.AppQualite.controller;

import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import rb.richebois.AppQualite.Dtos.ValeurIndicateurRequest;
import rb.richebois.AppQualite.entity.DetailIndicateur;
import rb.richebois.AppQualite.entity.Indicateur;
import rb.richebois.AppQualite.service.DetailIndicateurService;
import rb.richebois.AppQualite.service.IndicateurService;

import java.util.List;

@CrossOrigin(origins = "*", maxAge = 3600)
@AllArgsConstructor
@RestController
@RequestMapping("/api/detailIndicateur")
public class detailIndicateurController {
    private DetailIndicateurService detailIndicateurService;
    /*    @PreAuthorize("hasAnyAuthority('admin')")*/
    @PostMapping("/add")
    public DetailIndicateur AddIndicateurr(@RequestBody DetailIndicateur indicateur){

        return  detailIndicateurService.save(indicateur);
    }
    @GetMapping("/getAll")
    public List<DetailIndicateur> getAllIndicateurs(){
        return detailIndicateurService.findAll();
    }

    @GetMapping("/IndicateurById/{id}")
    /*  @PreAuthorize("hasAnyAuthority('admin')")*/
    public DetailIndicateur getIndicateurById(@PathVariable int id) {
        return detailIndicateurService.findById(id);
    }


    /*    @PreAuthorize("hasAnyAuthority('admin')")*/
    @PutMapping("/update/{id}")
    public DetailIndicateur updateIndicateur(@PathVariable("id") int id,@RequestBody DetailIndicateur indicateur){

        return  detailIndicateurService.update(indicateur,id);
    }

    /*    @PreAuthorize("hasAnyAuthority('admin')")*/
    @DeleteMapping("/delete/{id}")
    /*  @PreAuthorize("hasAnyAuthority('admin')")*/
    public void deleteIndicateur(@PathVariable("id") int id){
        detailIndicateurService.delete(id);

    }
    @GetMapping("/exists-Ajout")
    public ResponseEntity<Boolean> existsByAnneeMoisAndIndicateur(
            @RequestParam int annee,
            @RequestParam int mois,
            @RequestParam Long indicateurId
    ) {
        boolean exists = detailIndicateurService.existsForMonthAndYear(annee, mois, indicateurId);
        return ResponseEntity.ok(exists);
    }
    @GetMapping("/exists-update")
    public ResponseEntity<Boolean> existsByAnneeMoisAndIndicateurUpdate(
            @RequestParam Long indicateurId,
            @RequestParam int annee,
            @RequestParam int mois,
            @RequestParam(required = false) Long excludeId
    ) {

        return ResponseEntity.ok(detailIndicateurService.existsDetailForIndicateur(indicateurId, annee, mois, excludeId));
    }
    @GetMapping("/has-details/{id}")
    public ResponseEntity<Boolean> hasDetails(@PathVariable Long id) {
        boolean has = detailIndicateurService.hasDetailsForIndicateur(id);
        return ResponseEntity.ok(has);
    }
    @PostMapping("/by-annee-indicateurs")
    public ResponseEntity<List<DetailIndicateur>> getDetailsByAnneeAndIndicateurs(@RequestBody ValeurIndicateurRequest req) {
        List<DetailIndicateur> result = detailIndicateurService.getByAnneeAndIndicateurs(req.getAnnee(), req.getIds());
        return ResponseEntity.ok(result);
    }
    @GetMapping("/getDetailsParMois")
    public List<DetailIndicateur> getDetailsParMois(
            @RequestParam int annee,
            @RequestParam Long idIndicateur) {
        return detailIndicateurService.getDetailsComplets(annee, idIndicateur);
    }
    //New method of DetailService
    @PostMapping("/details")
    public ResponseEntity<?> ajouterDetail(@RequestBody DetailIndicateur detail) {
        detailIndicateurService.ajouterDetailEtMettreAJourMoyenne(detail);
        return ResponseEntity.ok().build();
    }

}

