package brex.interview.model

import jakarta.persistence.Column
import jakarta.persistence.Entity
import jakarta.persistence.EnumType
import jakarta.persistence.Enumerated
import jakarta.persistence.Id
import jakarta.persistence.Table
import java.time.Instant
import java.util.UUID

enum class ExpenseCategory { TRAVEL, MEALS, SOFTWARE, OFFICE, OTHER }

enum class ExpenseStatus { PENDING, APPROVED, REJECTED }

@Entity
@Table(name = "expenses")
class Expense(
    @Id
    val id: UUID = UUID.randomUUID(),
    @Column(nullable = false, length = 120)
    val merchant: String,
    @Column(name = "amount_cents", nullable = false)
    val amountCents: Long,
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    val category: ExpenseCategory,
    @Column(length = 500)
    val description: String? = null,
    @Column(name = "submitted_by", nullable = false, length = 120)
    val submittedBy: String,
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    var status: ExpenseStatus = ExpenseStatus.PENDING,
    @Column(name = "rejection_reason", length = 500)
    var rejectionReason: String? = null,
    @Column(name = "created_at", nullable = false)
    val createdAt: Instant = Instant.now(),
    @Column(name = "decided_at")
    var decidedAt: Instant? = null
)
