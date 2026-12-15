from django.contrib import admin

from .models import CategoriaProblema, DocumentoNecessario, OrgaoPublico, RegraTriagem, TermoGlossario


@admin.register(CategoriaProblema)
class CategoriaProblemaAdmin(admin.ModelAdmin):
    list_display = ("nome", "slug", "icone", "ordem", "ativa")
    list_editable = ("ordem", "ativa")
    prepopulated_fields = {"slug": ("nome",)}


class DocumentoInline(admin.TabularInline):
    model = DocumentoNecessario
    extra = 1


@admin.register(OrgaoPublico)
class OrgaoPublicoAdmin(admin.ModelAdmin):
    list_display = ("nome", "slug", "telefone")
    prepopulated_fields = {"slug": ("nome",)}
    filter_horizontal = ("glossario",)
    inlines = [DocumentoInline]


@admin.register(DocumentoNecessario)
class DocumentoNecessarioAdmin(admin.ModelAdmin):
    list_display = ("nome", "orgao", "categoria", "obrigatorio", "ordem")
    list_filter = ("orgao", "categoria", "obrigatorio")
    search_fields = ("nome",)


@admin.register(RegraTriagem)
class RegraTriagemAdmin(admin.ModelAdmin):
    list_display = (
        "descricao", "categoria", "envolve_empresa", "pode_pagar_advogado",
        "risco_imediato", "afeta_coletivo", "orgao", "prioridade", "ativa",
    )
    list_filter = ("orgao", "categoria", "ativa")
    list_editable = ("prioridade", "ativa")
    search_fields = ("descricao", "justificativa")


admin.site.register(TermoGlossario)
