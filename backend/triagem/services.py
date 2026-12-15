"""Lógica de decisão da triagem (separada das views para facilitar testes)."""
from django.db.models import Q

from .models import DocumentoNecessario, OrgaoPublico, RegraTriagem

ORGAO_PADRAO_SLUG = "defensoria-publica"


def escolher_regra(categoria, respostas):
    """Retorna a regra vencedora (maior prioridade, depois mais específica) ou None."""
    regras = RegraTriagem.objects.filter(ativa=True).filter(
        Q(categoria__isnull=True) | Q(categoria=categoria)
    ).select_related("orgao")
    candidatas = [r for r in regras if r.casa_com(categoria.id, respostas)]
    if not candidatas:
        return None
    return max(candidatas, key=lambda r: (r.prioridade, r.especificidade()))


def documentos_para(orgao, categoria):
    """Documentos do órgão: os gerais + os específicos da categoria."""
    return DocumentoNecessario.objects.filter(orgao=orgao).filter(
        Q(categoria__isnull=True) | Q(categoria=categoria)
    )


def triar(categoria, respostas):
    """Devolve (orgao, justificativa, alerta). Usa a Defensoria como fallback seguro."""
    regra = escolher_regra(categoria, respostas)
    if regra:
        return regra.orgao, regra.justificativa, regra.alerta_urgencia
    orgao = OrgaoPublico.objects.filter(slug=ORGAO_PADRAO_SLUG).first() or OrgaoPublico.objects.first()
    texto = (
        "Não encontramos uma regra específica para o seu caso. Na dúvida, a porta de entrada mais "
        "segura é um órgão que oriente gratuitamente e encaminhe você ao lugar certo."
    )
    return orgao, texto, ""
