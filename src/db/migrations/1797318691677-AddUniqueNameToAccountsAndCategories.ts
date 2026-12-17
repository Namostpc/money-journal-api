import { MigrationInterface, QueryRunner } from "typeorm";

export class AddUniqueNameToAccountsAndCategories1797318691677 implements MigrationInterface {
    name = 'AddUniqueNameToAccountsAndCategories1797318691677'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "accounts" ADD CONSTRAINT "UQ_b5b3b2f82aa6da1a5104cf38354" UNIQUE ("user_id", "name")`);
        await queryRunner.query(`ALTER TABLE "categories" ADD CONSTRAINT "UQ_ea3f375b219b0de83ba4ac71c17" UNIQUE ("user_id", "name", "type")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "categories" DROP CONSTRAINT "UQ_ea3f375b219b0de83ba4ac71c17"`);
        await queryRunner.query(`ALTER TABLE "accounts" DROP CONSTRAINT "UQ_b5b3b2f82aa6da1a5104cf38354"`);
    }

}
