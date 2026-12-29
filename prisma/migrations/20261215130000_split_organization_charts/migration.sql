START TRANSACTION;

-- Preserve the previous hierarchy for administrative review.
UPDATE `OrganizationNode` SET `active` = false, `updatedAt` = NOW(3) WHERE `active` = true;

INSERT INTO `OrganizationNode`
(`id`, `title`, `personName`, `description`, `type`, `parentId`, `order`, `active`, `createdAt`, `updatedAt`)
VALUES
('org-uni-presidencia', 'Presidente', 'Nelson Cerqueira', NULL, 'ENTITY', NULL, 0, true, NOW(3), NOW(3)),
('org-uni-vice', 'Vice-presidente', 'Michele', NULL, 'LEADERSHIP', 'org-uni-presidencia', 0, true, NOW(3), NOW(3)),
('org-uni-gestao', 'Diretoria de Gestão, Comunicação e Marketing', 'Patrícia Louise', NULL, 'DEPARTMENT', 'org-uni-presidencia', 1, true, NOW(3), NOW(3)),
('org-uni-financas', 'Diretoria de Finanças e Controladoria', 'Daniel Cerqueira', NULL, 'DEPARTMENT', 'org-uni-presidencia', 2, true, NOW(3), NOW(3)),
('org-uni-reitoria', 'Reitoria', 'Alandra', NULL, 'LEADERSHIP', NULL, 1, true, NOW(3), NOW(3)),
('org-uni-consupa', 'CONSUPA', NULL, 'Conselho Superior de Administração', 'ADVISORY', 'org-uni-reitoria', 0, true, NOW(3), NOW(3)),
('org-uni-consu', 'CONSU', NULL, 'Conselho Universitário', 'ADVISORY', 'org-uni-reitoria', 1, true, NOW(3), NOW(3)),
('org-uni-academica', 'Pró-Reitoria Acadêmica', 'Carol', NULL, 'DEPARTMENT', 'org-uni-reitoria', 2, true, NOW(3), NOW(3)),
('org-uni-administrativa', 'Pró-Reitoria Administrativa e Financeira', 'Weslley', NULL, 'DEPARTMENT', 'org-uni-reitoria', 3, true, NOW(3), NOW(3)),
('org-uni-academica-0', 'Secretaria de Registros Acadêmicos (SRA)', NULL, NULL, 'SECTOR', 'org-uni-academica', 0, true, NOW(3), NOW(3)),
('org-uni-academica-1', 'Coordenação de Pesquisa e Extensão', NULL, NULL, 'SECTOR', 'org-uni-academica', 1, true, NOW(3), NOW(3)),
('org-uni-academica-2', 'Coordenação de Pós-Graduação', NULL, NULL, 'SECTOR', 'org-uni-academica', 2, true, NOW(3), NOW(3)),
('org-uni-academica-3', 'Coordenação de Graduação', NULL, NULL, 'SECTOR', 'org-uni-academica', 3, true, NOW(3), NOW(3)),
('org-uni-academica-4', 'Biblioteca', NULL, NULL, 'SECTOR', 'org-uni-academica', 4, true, NOW(3), NOW(3)),
('org-uni-academica-5', 'Núcleo Sociopsicopedagógico (NUSP)', NULL, NULL, 'SECTOR', 'org-uni-academica', 5, true, NOW(3), NOW(3)),
('org-uni-academica-6', 'Comissão Própria de Avaliação (CPA)', NULL, NULL, 'SECTOR', 'org-uni-academica', 6, true, NOW(3), NOW(3)),
('org-uni-academica-7', 'PIC', NULL, NULL, 'SECTOR', 'org-uni-academica', 7, true, NOW(3), NOW(3)),
('org-uni-academica-8', 'Colegiados de Cursos', NULL, NULL, 'SECTOR', 'org-uni-academica', 8, true, NOW(3), NOW(3)),
('org-uni-academica-9', 'Ouvidoria', NULL, NULL, 'SECTOR', 'org-uni-academica', 9, true, NOW(3), NOW(3)),
('org-uni-administrativa-0', 'Secretaria Administrativa e Financeira', NULL, NULL, 'SECTOR', 'org-uni-administrativa', 0, true, NOW(3), NOW(3)),
('org-uni-administrativa-1', 'Secretaria Financeira', NULL, NULL, 'SECTOR', 'org-uni-administrativa', 1, true, NOW(3), NOW(3)),
('org-uni-administrativa-2', 'Coordenação de TI', NULL, NULL, 'SECTOR', 'org-uni-administrativa', 2, true, NOW(3), NOW(3)),
('org-uni-administrativa-3', 'Coordenação de Marketing', NULL, NULL, 'SECTOR', 'org-uni-administrativa', 3, true, NOW(3), NOW(3)),
('org-uni-administrativa-4', 'Coordenação de Recursos Humanos', NULL, NULL, 'SECTOR', 'org-uni-administrativa', 4, true, NOW(3), NOW(3)),
('org-uni-administrativa-5', 'Prefeitura do Campus', NULL, NULL, 'SECTOR', 'org-uni-administrativa', 5, true, NOW(3), NOW(3)),
('org-uni-administrativa-6', 'CAE — Central de Atendimento ao Aluno', NULL, NULL, 'SECTOR', 'org-uni-administrativa', 6, true, NOW(3), NOW(3)),
('org-uni-administrativa-7', 'Central de Carreiras', NULL, NULL, 'SECTOR', 'org-uni-administrativa', 7, true, NOW(3), NOW(3));

COMMIT;
