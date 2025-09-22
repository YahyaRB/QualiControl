export const ROLES = {
  ADMIN: 'Admin',
  CONSULTEUR: 'Consulteur',
  QUALITE: 'Qualite',
  DIRECTION: 'Direction',
  UTILISATEUR: 'Utilisateur',
};

export const ROLES_ADMINISTRATION: string[] = [ROLES.ADMIN, ROLES.QUALITE, ROLES.CONSULTEUR, ROLES.DIRECTION];
export const ROLES_ADMIN = [ROLES.ADMIN];
export const ROLES_UTILISATEUR = [ROLES.UTILISATEUR];
export const ROLES_ADMIN_QUALITE = [ROLES.ADMIN, ROLES.QUALITE];
export const ROLES_CHANTIER = [ROLES.UTILISATEUR, ROLES.CONSULTEUR];
export const ROLES_ALL = [ROLES.ADMIN, ROLES.QUALITE, ROLES.CONSULTEUR, ROLES.DIRECTION, ROLES.UTILISATEUR];

// Rôles de fallback
export const ROLES_USER = ['USER', 'ROLE_USER'];

// Fonction utilitaire pour normaliser les rôles
export function normalizeRoles(roles: string[]): string[] {
  return roles.map(role => role.toUpperCase().trim());
}

// Fonction améliorée pour vérifier si un utilisateur a au moins un des rôles requis
export function hasAnyRole(userRoles: string[], requiredRoles: string[]): boolean {
  if (!userRoles || userRoles.length === 0) {
    console.log('❌ hasAnyRole: Pas de rôles utilisateur');
    return false;
  }

  if (!requiredRoles || requiredRoles.length === 0) {
    console.log('❌ hasAnyRole: Pas de rôles requis');
    return false;
  }

  const normalizedUserRoles = normalizeRoles(userRoles);
  const normalizedRequiredRoles = normalizeRoles(requiredRoles);

  console.log('🔍 hasAnyRole - Vérification:', {
    userRoles: normalizedUserRoles,
    requiredRoles: normalizedRequiredRoles
  });

  // Vérification directe
  let hasRole = normalizedRequiredRoles.some(role => normalizedUserRoles.includes(role));

  // Si pas de correspondance directe, vérifier les variantes avec ROLE_ prefix
  if (!hasRole) {
    for (const requiredRole of normalizedRequiredRoles) {
      // Vérifier si l'utilisateur a ROLE_X quand on cherche X
      if (normalizedUserRoles.includes(`ROLE_${requiredRole}`)) {
        hasRole = true;
        break;
      }
      // Vérifier si l'utilisateur a X quand on cherche ROLE_X
      if (requiredRole.startsWith('ROLE_') && normalizedUserRoles.includes(requiredRole.substring(5))) {
        hasRole = true;
        break;
      }
    }
  }

  console.log('🔍 hasAnyRole - Résultat:', hasRole);
  return hasRole;
}

// Fonction de debug pour afficher tous les rôles
export function debugRoles(userRoles: string[], requiredRoles: string[]): void {
  console.log('=== DEBUG ROLES ===');
  console.log('User roles (raw):', userRoles);
  console.log('User roles (normalized):', normalizeRoles(userRoles));
  console.log('Required roles (raw):', requiredRoles);
  console.log('Required roles (normalized):', normalizeRoles(requiredRoles));
  console.log('Has any role:', hasAnyRole(userRoles, requiredRoles));
  console.log('==================');
}
