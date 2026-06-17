package com.example.myweb.Repository;

import com.example.myweb.Entity.PhanHoiComment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PhanHoiCommentRepository extends JpaRepository<PhanHoiComment, Integer> {
    List<PhanHoiComment> findByPhanHoi_FeedbackIdOrderByCreatedAtAsc(Integer feedbackId);
}
