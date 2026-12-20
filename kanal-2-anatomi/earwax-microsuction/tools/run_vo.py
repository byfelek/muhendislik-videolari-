# wrapper: point certifi at the sandbox proxy CA bundle (no verification disabled), then run vo_edge.py
import certifi, runpy, sys
certifi.where = lambda: "/root/.ccr/ca-bundle.crt"
sys.argv = ["vo_edge.py"] + sys.argv[1:]
runpy.run_path("tools/vo_edge.py", run_name="__main__")
