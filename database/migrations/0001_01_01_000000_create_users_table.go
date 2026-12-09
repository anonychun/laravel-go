package migrations

import (
	"context"

	"go.laravel.com/db"
	"go.laravel.com/schema"
	"go.laravel.com/session"
)

func createUsersTable(ctx context.Context) error {
	err := schema.Create(ctx, "users", func(table *schema.Blueprint) {
		table.UUID("id").Primary().Default(db.Raw("uuidv7()"))
		table.Text("name")
		table.Text("email").Unique()
		table.Timestamp("email_verified_at").Nullable()
		table.Text("password")
		table.RememberToken()
		table.Timestamps()
	})
	if err != nil {
		return err
	}

	return session.CreateTable(ctx)
}
