package itsm_service_desk.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import itsm_service_desk.entity.Category;

public interface CategoryRepository extends JpaRepository<Category, Long> {

}