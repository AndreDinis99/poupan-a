using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Poupanca.Api.Migrations
{
    /// <inheritdoc />
    public partial class Inicial : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Categorias",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    Nome = table.Column<string>(type: "TEXT", maxLength: 100, nullable: false),
                    Tipo = table.Column<int>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Categorias", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Movimentos",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    Tipo = table.Column<int>(type: "INTEGER", nullable: false),
                    Valor = table.Column<string>(type: "TEXT", nullable: false),
                    Data = table.Column<DateOnly>(type: "TEXT", nullable: false),
                    Descricao = table.Column<string>(type: "TEXT", maxLength: 500, nullable: false),
                    CategoriaId = table.Column<int>(type: "INTEGER", nullable: false),
                    CriadoEm = table.Column<DateTime>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Movimentos", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Movimentos_Categorias_CategoriaId",
                        column: x => x.CategoriaId,
                        principalTable: "Categorias",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.InsertData(
                table: "Categorias",
                columns: new[] { "Id", "Nome", "Tipo" },
                values: new object[,]
                {
                    { 1, "Alimentação", 1 },
                    { 2, "Casa", 1 },
                    { 3, "Transportes", 1 },
                    { 4, "Saúde", 1 },
                    { 5, "Lazer", 1 },
                    { 6, "Educação", 1 },
                    { 7, "Contas e Serviços", 1 },
                    { 8, "Outros", 1 },
                    { 101, "Salário", 2 },
                    { 102, "Prémios", 2 },
                    { 103, "Reembolsos", 2 },
                    { 104, "Investimentos", 2 },
                    { 105, "Outros", 2 }
                });

            migrationBuilder.CreateIndex(
                name: "IX_Categorias_Tipo_Nome",
                table: "Categorias",
                columns: new[] { "Tipo", "Nome" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Movimentos_CategoriaId",
                table: "Movimentos",
                column: "CategoriaId");

            migrationBuilder.CreateIndex(
                name: "IX_Movimentos_Data",
                table: "Movimentos",
                column: "Data");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Movimentos");

            migrationBuilder.DropTable(
                name: "Categorias");
        }
    }
}
