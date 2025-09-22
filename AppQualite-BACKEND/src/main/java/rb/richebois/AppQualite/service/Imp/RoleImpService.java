package rb.richebois.AppQualite.service.Imp;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import rb.richebois.AppQualite.entity.Role;
import rb.richebois.AppQualite.repository.RoleRepository;
import rb.richebois.AppQualite.service.RoleService;


import java.util.List;
import java.util.Optional;

@Service
public class RoleImpService implements RoleService {
    @Autowired
    private RoleRepository roleRepository;

    @Override
    public List<Role> getAllRoles() {
        return roleRepository.findAll(Sort.by(Sort.Direction.ASC,"name"));
    }

    @Override
    public Role addRole(Role role) {
        return roleRepository.save(role);
    }

    @Override
    public Optional<Role> getRoleById(int id) {
        return roleRepository.findById( id);
    }

    @Override
    public Role updateRole(Role role, int id) {
        role.setId(id);
        return roleRepository.save(role);
    }

    @Override
    public void deleteRole(int id) {
        roleRepository.deleteById(id);
    }

    @Override
    public Role getRoleByName(String name) {

        return roleRepository.findByName(name).get();
    }
}
