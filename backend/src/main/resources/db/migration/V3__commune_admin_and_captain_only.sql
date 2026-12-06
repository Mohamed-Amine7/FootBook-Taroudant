-- 1. Supprimer le rôle FIELD_MANAGER et ne garder que PLAYER (Capitaine) et ADMIN (Commune de Taroudant)
UPDATE users SET role = 'ADMIN' WHERE role = 'FIELD_MANAGER';

ALTER TABLE users DROP CONSTRAINT IF EXISTS chk_users_role;
ALTER TABLE users ADD CONSTRAINT chk_users_role CHECK (role IN ('PLAYER', 'ADMIN'));

-- 2. Supprimer la table des invitations individuelles de joueurs (seul le capitaine représente l'équipe)
DROP TABLE IF EXISTS team_invitations;
