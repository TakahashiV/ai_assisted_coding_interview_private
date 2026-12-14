package brex.interview.service

import brex.interview.dto.CreateExpenseRequest
import brex.interview.dto.ExpenseSummaryDTO
import brex.interview.dto.StatusTotalDTO
import brex.interview.error.ConflictException
import brex.interview.error.NotFoundException
import brex.interview.model.Expense
import brex.interview.model.ExpenseStatus
import brex.interview.repository.ExpenseRepository
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import java.time.Instant
import java.util.UUID

@Service
@Transactional(readOnly = true)
class ExpenseService(
    private val expenseRepository: ExpenseRepository
) {
    fun list(status: ExpenseStatus?): List<Expense> =
        if (status == null) {
            expenseRepository.findAllByOrderByCreatedAtDesc()
        } else {
            expenseRepository.findAllByStatusOrderByCreatedAtDesc(status)
        }

    fun get(id: UUID): Expense = expenseRepository.findById(id).orElseThrow { NotFoundException("Expense $id not found") }

    @Transactional
    fun create(request: CreateExpenseRequest): Expense =
        expenseRepository.save(
            Expense(
                merchant = request.merchant.trim(),
                amountCents = requireNotNull(request.amountCents),
                category = requireNotNull(request.category),
                description = request.description?.trim()?.ifBlank { null },
                submittedBy = request.submittedBy.trim()
            )
        )

    @Transactional
    fun approve(id: UUID): Expense =
        decide(id) {
            it.status = ExpenseStatus.APPROVED
        }

    @Transactional
    fun reject(
        id: UUID,
        reason: String?
    ): Expense =
        decide(id) {
            it.status = ExpenseStatus.REJECTED
            it.rejectionReason = reason?.trim()?.ifBlank { null }
        }

    fun summary(): ExpenseSummaryDTO {
        val totals = expenseRepository.totalsByStatus().associateBy { it.status }

        fun of(status: ExpenseStatus) = totals[status]?.let { StatusTotalDTO(it.count, it.totalCents) } ?: StatusTotalDTO(0, 0)
        return ExpenseSummaryDTO(
            pending = of(ExpenseStatus.PENDING),
            approved = of(ExpenseStatus.APPROVED),
            rejected = of(ExpenseStatus.REJECTED)
        )
    }

    /** Decisions are final: only PENDING expenses can transition. */
    private fun decide(
        id: UUID,
        apply: (Expense) -> Unit
    ): Expense {
        val expense = get(id)
        if (expense.status != ExpenseStatus.PENDING) {
            throw ConflictException("Expense is already ${expense.status.name.lowercase()}")
        }
        apply(expense)
        expense.decidedAt = Instant.now()
        return expenseRepository.save(expense)
    }
}
