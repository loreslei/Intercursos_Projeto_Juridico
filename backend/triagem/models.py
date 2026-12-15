"""Modelos do domínio de triagem. Tudo é editável pelo Django Admin."""
from django.db import models


class CategoriaProblema(models.Model):
    """Tema do problema escolhido na Etapa 1 do questionário."""

    slug = models.SlugField(unique=True, help_text="Identificador usado pelo frontend (ex.: consumo).")
    nome = models.CharField(max_length=120)
    descricao = models.CharField(max_length=255, blank=True)
    icone = models.CharField(
        max_length=40,
        default="scale",
        help_text="Nome do ícone: shopping-cart, users, heart-pulse, leaf, home, scale.",
    )
    ordem = models.PositiveSmallIntegerField(default=0)
    ativa = models.BooleanField(default=True)

    class Meta:
        ordering = ["ordem", "nome"]
        verbose_name = "Categoria de problema"
        verbose_name_plural = "Categorias de problema"

    def __str__(self):
        return self.nome


class TermoGlossario(models.Model):
    """Termo jurídico explicado em linguagem simples."""

    termo = models.CharField(max_length=80, unique=True)
    definicao = models.TextField(help_text="Explicação curta, sem juridiquês.")

    class Meta:
        ordering = ["termo"]
        verbose_name = "Termo do glossário"
        verbose_name_plural = "Termos do glossário"

    def __str__(self):
        return self.termo


class OrgaoPublico(models.Model):
    """Órgão para o qual o cidadão pode ser encaminhado."""

    slug = models.SlugField(unique=True)
    nome = models.CharField(max_length=120)
    o_que_faz = models.TextField(help_text="Parágrafo curto explicando o que o órgão faz.")
    como_atende = models.TextField(blank=True, help_text="Como procurar atendimento (opcional).")
    site = models.URLField(blank=True)
    telefone = models.CharField(max_length=40, blank=True)
    glossario = models.ManyToManyField(TermoGlossario, blank=True, related_name="orgaos")

    class Meta:
        ordering = ["nome"]
        verbose_name = "Órgão público"
        verbose_name_plural = "Órgãos públicos"

    def __str__(self):
        return self.nome


class DocumentoNecessario(models.Model):
    """Item do checklist. Sem categoria = vale para qualquer caso do órgão."""

    orgao = models.ForeignKey(OrgaoPublico, on_delete=models.CASCADE, related_name="documentos")
    categoria = models.ForeignKey(
        CategoriaProblema, null=True, blank=True, on_delete=models.CASCADE, related_name="documentos",
        help_text="Deixe em branco para aplicar a todas as categorias deste órgão.",
    )
    nome = models.CharField(max_length=160)
    descricao = models.CharField(max_length=255, blank=True)
    obrigatorio = models.BooleanField(default=True)
    ordem = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["-obrigatorio", "ordem", "nome"]
        verbose_name = "Documento necessário"
        verbose_name_plural = "Documentos necessários"

    def __str__(self):
        return f"{self.nome} ({self.orgao.nome})"


class RegraTriagem(models.Model):
    """
    Regra de decisão. Campos booleanos vazios (Desconhecido) significam
    "não importa". A regra com maior prioridade entre as que casam vence;
    empate é decidido pelo número de condições preenchidas (mais específica).
    """

    descricao = models.CharField(max_length=200, help_text="Nome interno da regra.")
    categoria = models.ForeignKey(
        CategoriaProblema, null=True, blank=True, on_delete=models.CASCADE, related_name="regras",
        help_text="Vazio = qualquer categoria.",
    )
    envolve_empresa = models.BooleanField(null=True, blank=True, help_text="Envolve abuso de empresa/loja?")
    pode_pagar_advogado = models.BooleanField(null=True, blank=True)
    risco_imediato = models.BooleanField(null=True, blank=True, help_text="Risco imediato à saúde ou à vida?")
    afeta_coletivo = models.BooleanField(null=True, blank=True, help_text="Afeta várias pessoas?")
    orgao = models.ForeignKey(OrgaoPublico, on_delete=models.PROTECT, related_name="regras")
    prioridade = models.PositiveSmallIntegerField(default=50, help_text="Maior vence (0–100).")
    justificativa = models.TextField(help_text="Por que este órgão é o indicado (1 parágrafo curto).")
    alerta_urgencia = models.CharField(
        max_length=255, blank=True, help_text="Mensagem de destaque (ex.: ligue 192 em emergências)."
    )
    ativa = models.BooleanField(default=True)

    CAMPOS_CONDICAO = ("envolve_empresa", "pode_pagar_advogado", "risco_imediato", "afeta_coletivo")

    class Meta:
        ordering = ["-prioridade", "descricao"]
        verbose_name = "Regra de triagem"
        verbose_name_plural = "Regras de triagem"

    def __str__(self):
        return f"[{self.prioridade}] {self.descricao} → {self.orgao.nome}"

    def especificidade(self):
        """Quantidade de condições preenchidas (inclui categoria)."""
        n = sum(getattr(self, c) is not None for c in self.CAMPOS_CONDICAO)
        return n + (1 if self.categoria_id else 0)

    def casa_com(self, categoria_id, respostas):
        """Retorna True se todas as condições preenchidas coincidem com as respostas."""
        if self.categoria_id and self.categoria_id != categoria_id:
            return False
        for campo in self.CAMPOS_CONDICAO:
            esperado = getattr(self, campo)
            if esperado is not None and esperado != respostas[campo]:
                return False
        return True
