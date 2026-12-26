"""Stands in for Cloudflare's own module, so the web part can be tested on any computer."""


class asgi:
    @staticmethod
    def entrypoint(app):
        return app
