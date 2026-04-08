package com.leo.roomcontractservice.model;

import jakarta.persistence.*;
import lombok.*;

import java.util.Date;

@Entity
@Table(name = "contract")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Contract2 {

    @Id
    private String id;

    @Temporal(TemporalType.DATE)
    private Date startDate;

    @Temporal(TemporalType.DATE)
    private Date endDate;

    private double priceSnapshot;
    private double deposit;

    @Enumerated(EnumType.STRING)
    private ContractStatus status;  // RENTED or AVAILABLE

    @Column(name = "room_id")
    private String roomId;

    @Column(name = "user_id")
    private String userId;
}
