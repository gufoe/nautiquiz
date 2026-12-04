-- Until December 2026 the "Carteggio 42D" section served the 5D questions, so every
-- row saved as 42d refers to a 5D question id. Move those rows to 5d, dropping
-- favourites and reports the same user already has on 5d. Idempotent.
DELETE FROM `quiz_favorites` WHERE `quiz_kind` = '42d' AND EXISTS (SELECT 1 FROM `quiz_favorites` f WHERE f.`quiz_kind` = '5d' AND f.`user_id` = `quiz_favorites`.`user_id` AND f.`question_id` = `quiz_favorites`.`question_id`);
--> statement-breakpoint
UPDATE `quiz_favorites` SET `quiz_kind` = '5d' WHERE `quiz_kind` = '42d';
--> statement-breakpoint
DELETE FROM `quiz_issue_reports` WHERE `quiz_kind` = '42d' AND EXISTS (SELECT 1 FROM `quiz_issue_reports` r WHERE r.`quiz_kind` = '5d' AND r.`user_id` = `quiz_issue_reports`.`user_id` AND r.`question_id` = `quiz_issue_reports`.`question_id`);
--> statement-breakpoint
UPDATE `quiz_issue_reports` SET `quiz_kind` = '5d' WHERE `quiz_kind` = '42d';
--> statement-breakpoint
UPDATE `answers` SET `quiz_kind` = '5d' WHERE `quiz_kind` = '42d';
