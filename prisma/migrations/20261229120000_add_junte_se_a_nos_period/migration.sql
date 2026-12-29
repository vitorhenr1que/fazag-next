ALTER TABLE `JunteSeANos` ADD COLUMN `period` VARCHAR(6) NULL;

-- As indicações anteriores à implantação pertencem à captação de 2027.1.
UPDATE `JunteSeANos` SET `period` = '2027.1' WHERE `period` IS NULL;
