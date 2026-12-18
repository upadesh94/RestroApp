package com.dineloop.backend.infra

import com.zaxxer.hikari.HikariConfig
import com.zaxxer.hikari.HikariDataSource
import org.flywaydb.core.Flyway
import org.slf4j.LoggerFactory

object DatabaseFactory {
    private val logger = LoggerFactory.getLogger(DatabaseFactory::class.java)
    private var dataSource: HikariDataSource? = null

    fun initIfConfigured() {
        val dbUrl = System.getenv("DATABASE_URL") ?: return
        val dbUser = System.getenv("DATABASE_USER") ?: "dineloop"
        val dbPass = System.getenv("DATABASE_PASSWORD") ?: "dineloop_dev"

        val config = HikariConfig().apply {
            jdbcUrl = dbUrl
            username = dbUser
            password = dbPass
            maximumPoolSize = 10
            isAutoCommit = false
            transactionIsolation = "TRANSACTION_REPEATABLE_READ"
        }

        val ds = HikariDataSource(config)
        dataSource = ds

        Flyway.configure()
            .dataSource(ds)
            .locations("classpath:db/migration")
            .load()
            .migrate()

        logger.info("PostgreSQL Flyway migrations verified against {}", dbUrl)
    }

    fun close() {
        dataSource?.close()
    }
}
