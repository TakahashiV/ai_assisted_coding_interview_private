package brex.interview.repository

import brex.interview.model.Expense
import brex.interview.model.ExpenseStatus
import org.springframework.data.jpa.repository.JpaRepository
import org.springframework.data.jpa.repository.Query
import java.util.UUID

interface ExpenseStatusTotals {
    val status: ExpenseStatus
    val count: Long
    val totalCents: Long
}

interface ExpenseRepository : JpaRepository<Expense, UUID> {
    fun findAllByOrderByCreatedAtDesc(): List<Expense>

    fun findAllByStatusOrderByCreatedAtDesc(status: ExpenseStatus): List<Expense>

    @Query(
        "SELECT e.status AS status, COUNT(e) AS count, COALESCE(SUM(e.amountCents), 0) AS totalCents " +
            "FROM Expense e GROUP BY e.status"
    )
    fun totalsByStatus(): List<ExpenseStatusTotals>
}
