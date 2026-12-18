package itsm_service_desk.service;

import java.util.List;

import org.springframework.stereotype.Service;

import itsm_service_desk.entity.Category;
import itsm_service_desk.repository.CategoryRepository;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    // Get all categories
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    // Get category by ID
    public Category getCategoryById(Long id) {
        return categoryRepository.findById(id).orElse(null);
    }

    // Save category
    public Category saveCategory(Category category) {
        return categoryRepository.save(category);
    }
}