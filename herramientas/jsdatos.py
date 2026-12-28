"""Lee las tablas de datos escritas en JavaScript dentro del juego (por ejemplo `const EN = {...}`)
y las convierte en diccionarios y listas de Python. No ejecuta JavaScript: solo entiende
objetos, listas, textos, números, true, false y null."""
import re

class ErrorJS(Exception):
    pass

_ID = re.compile(r'[A-Za-z_$][\w$]*')
_NUM = re.compile(r'-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?')


def _salta(s, i):
    n = len(s)
    while i < n:
        c = s[i]
        if c in ' \t\r\n':
            i += 1
        elif s.startswith('//', i):
            j = s.find('\n', i); i = n if j < 0 else j + 1
        elif s.startswith('/*', i):
            j = s.find('*/', i); i = n if j < 0 else j + 2
        else:
            break
    return i


def _texto(s, i):
    q = s[i]; i += 1; out = []
    while i < len(s):
        c = s[i]
        if c == '\\':
            nx = s[i + 1]
            out.append({'n': '\n', 't': '\t', 'r': '\r'}.get(nx, nx)); i += 2; continue
        if c == q:
            return ''.join(out), i + 1
        out.append(c); i += 1
    raise ErrorJS('texto sin cerrar')


def valor(s, i=0):
    """Lee un valor desde la posición i. Devuelve (valor, posición siguiente)."""
    i = _salta(s, i); c = s[i]
    if c == '{':
        obj = {}; i += 1
        while True:
            i = _salta(s, i)
            if s[i] == '}':
                return obj, i + 1
            if s[i] in '\'"':
                k, i = _texto(s, i)
            else:
                m = _ID.match(s, i) or _NUM.match(s, i)
                if not m:
                    raise ErrorJS(f'clave rara cerca de: {s[i:i+40]!r}')
                k = m.group(); i = m.end()
            i = _salta(s, i)
            if s[i] != ':':
                raise ErrorJS(f'falta ":" cerca de: {s[i:i+40]!r}')
            v, i = valor(s, i + 1); obj[k] = v
            i = _salta(s, i)
            if s[i] == ',':
                i += 1
    if c == '[':
        arr = []; i += 1
        while True:
            i = _salta(s, i)
            if s[i] == ']':
                return arr, i + 1
            v, i = valor(s, i); arr.append(v)
            i = _salta(s, i)
            if s[i] == ',':
                i += 1
    if c in '\'"':
        return _texto(s, i)
    m = _NUM.match(s, i)
    if m:
        t = m.group(); f = float(t)
        return (int(f) if f.is_integer() and '.' not in t and 'e' not in t.lower() else f), m.end()
    m = _ID.match(s, i)
    if m:
        w = m.group()
        if w in ('true', 'false'):
            return w == 'true', m.end()
        if w in ('null', 'undefined'):
            return None, m.end()
    raise ErrorJS(f'no entiendo este valor: {s[i:i+40]!r}')


def tabla(fuente, nombre):
    """Busca `const nombre = ...` en el código y devuelve su valor."""
    return valor(fuente, _busca(fuente, nombre))[0]


def _busca(fuente, nombre):
    m = re.search(r'\bconst ' + re.escape(nombre) + r'\s*=\s*', fuente) or \
        re.search(r'\bconst [^;\n]*?[\]}],\s*' + re.escape(nombre) + r'\s*=\s*', fuente)
    if not m:
        raise ErrorJS(f'no encontré la tabla {nombre}')
    return m.end()


def posicion(fuente, nombre):
    """Devuelve (inicio, fin) del valor de `const nombre = ...` dentro del texto."""
    i = _busca(fuente, nombre)
    return i, valor(fuente, i)[1]
