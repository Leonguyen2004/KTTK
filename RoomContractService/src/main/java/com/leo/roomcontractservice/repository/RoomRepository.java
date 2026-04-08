package com.leo.roomcontractservice.repository;

import com.leo.roomcontractservice.model.Room2;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RoomRepository extends JpaRepository<Room2, String> {
}
