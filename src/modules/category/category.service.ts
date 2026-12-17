import { DataSource } from "typeorm";
import { Categories } from "../../entities";
import { CategoryRequestBody } from "./category.type";
import { AppError, maskProfanity, PaginationParams, toSkipTake } from "../../utils";

export class CategoryService {
  constructor(private readonly dataSource: DataSource) {}

  private get categoryRepository() {
    return this.dataSource.getRepository(Categories);
  }

  async getAllCategories(userId: number, pagination: PaginationParams) {
    const categories = await this.categoryRepository.find({
      where: {
        user_id: userId,
      },
      order: {
        id: "DESC",
        created_at: "DESC",
      },
      ...toSkipTake(pagination),
    });

    const resultFormat = {
        list_categories: categories
    }
    return resultFormat;
  }

  async createCategory(userId: number, body: CategoryRequestBody) {
    const maskedName = maskProfanity(body.name);
    const findExistingCategory = await this.categoryRepository.findOne({
      where: {
        user_id: userId,
        name: maskedName,
        type: body.type,
      },
    });

    if (findExistingCategory) {
      throw new AppError(409, "CONFLICT", "Category already exists");
    }
    const newCategory = this.categoryRepository.create({
      user_id: userId,
      name: maskedName,
      type: body.type,
    });
    await this.categoryRepository.save(newCategory);
    return newCategory;
  }

  async deleteCategory(userId: number, categoryId: number) {
    const category = await this.categoryRepository.findOne({
      where: {
        user_id: userId,
        id: categoryId,
      },
    });
    if (!category) {
      throw new AppError(404, "NOT_FOUND", "Category not found");
    }
    await this.categoryRepository.delete(category.id);
    return {
        message: "Category deleted successfully"
    };
  }
}
