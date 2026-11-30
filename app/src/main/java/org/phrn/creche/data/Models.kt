package org.phrn.creche.data

data class User(
    val userId: String,
    val name: String,
    val username: String,
    val role: String, // Administrator, Cluster Coordinator, Crèche Supervisor, Other Supervisory Team Member
    val clusterAssignments: String, // e.g. "Rayagada, Koraput" or "All"
    val email: String = "phrhn.delhi@gmail.com",
    val activeStatus: Boolean = true,
    val canApprove: Boolean = false
)

data class Creche(
    val crecheId: String,
    val crecheName: String,
    val clusterId: String,
    val clusterName: String,
    val supervisorId: String,
    val supervisorName: String,
    val latitude: Double?,
    val longitude: Double?,
    val activeStatus: Boolean = true
)

data class Visit(
    val visitId: String,
    val crecheId: String,
    val crecheName: String,
    val clusterId: String,
    val clusterName: String,
    val visitDate: String,
    val visitingUserId: String,
    val visitingUserName: String,
    val observations: String,
    val createdAt: String
)

data class ReviewRemark(
    val id: String,
    val remark: String,
    val authorId: String,
    val authorName: String,
    val timestamp: String,
    val type: String // COMMENT, RETURN_WITH_REMARK, APPROVAL
)

data class AuditEvent(
    val id: String,
    val timestamp: String,
    val userId: String,
    val userName: String,
    val action: String,
    val remark: String? = null
)

data class ActionPoint(
    val actionPointId: String,
    val crecheId: String,
    val crecheName: String,
    val clusterId: String,
    val visitId: String,
    val visitDate: String,
    val description: String,
    val createdById: String,
    val createdByName: String,
    val createdAt: String,
    var status: String, // OPEN, RESOLVED, APPROVED, REOPENED
    var resolvedAt: String? = null,
    var resolvedByName: String? = null,
    var approvedAt: String? = null,
    var approvedByName: String? = null,
    val reviewRemarks: MutableList<ReviewRemark> = mutableListOf(),
    val auditTrail: MutableList<AuditEvent> = mutableListOf()
)
