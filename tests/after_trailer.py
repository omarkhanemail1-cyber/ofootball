"""Run an older browser suite through the normal Skip introduction button."""
from pathlib import Path
import runpy
import sys
from playwright.sync_api import Page

def with_skip(method):
    def visit(page,*args,**kwargs):
        response=method(page,*args,**kwargs)
        page.evaluate("document.getElementById('arrival')?.remove();document.body.classList.remove('arriving')")
        if page.locator('#ofCinema[open]').count():
            page.locator('#ofCinema .exit').click()
        return response
    return visit

Page.goto=with_skip(Page.goto)
Page.reload=with_skip(Page.reload)
suite=sys.argv.pop(1)
runpy.run_path(str(Path(__file__).parent/(suite+'.py')),run_name='__main__')
