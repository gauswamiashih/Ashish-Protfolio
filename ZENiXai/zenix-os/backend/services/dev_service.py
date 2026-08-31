import subprocess
import json
import base64
import re
import logging
from typing import Dict, Any

logger = logging.getLogger(__name__)

def execute_sandboxed_code(language: str, code_content: str) -> Dict[str, Any]:
    """Runs Python or Node.js code snippets in a subprocess and grabs console output."""
    language = language.lower().strip()
    if language not in ("python", "javascript", "node"):
        raise ValueError(f"Unsupported script runner language: {language}")
        
    try:
        if language == "python":
            proc = subprocess.run(
                ["python", "-c", code_content],
                capture_output=True,
                text=True,
                timeout=5
            )
        else: # JavaScript / Node.js
            proc = subprocess.run(
                ["node", "-e", code_content],
                capture_output=True,
                text=True,
                timeout=5
            )
            
        return {
            "stdout": proc.stdout,
            "stderr": proc.stderr,
            "exit_code": proc.returncode
        }
    except subprocess.TimeoutExpired:
        return {
            "stdout": "",
            "stderr": "Execution timed out (5 second sandbox threshold reached)",
            "exit_code": -1
        }
    except Exception as e:
        return {
            "stdout": "",
            "stderr": f"Subprocess launch failed: {str(e)}",
            "exit_code": -1
        }

def format_json_string(raw_json: str) -> str:
    try:
        parsed = json.loads(raw_json)
        return json.dumps(parsed, indent=2)
    except Exception as e:
        raise ValueError(f"Invalid JSON content: {str(e)}")

def process_base64(action: str, value: str) -> str:
    action = action.lower()
    if action == "encode":
        return base64.b64encode(value.encode('utf-8')).decode('utf-8')
    elif action == "decode":
        try:
            return base64.b64decode(value.encode('utf-8')).decode('utf-8')
        except Exception:
            raise ValueError("Malformed base64 inputs")
    else:
        raise ValueError(f"Unknown action: {action}")

def parse_jwt_payload(token: str) -> Dict[str, Any]:
    try:
        parts = token.split(".")
        if len(parts) != 3:
            raise ValueError("JWT token must consist of exactly 3 parts separated by dots.")
            
        # Decode header and payload blocks
        header_dec = base64.urlsafe_b64decode(parts[0] + "==").decode('utf-8')
        payload_dec = base64.urlsafe_b64decode(parts[1] + "==").decode('utf-8')
        
        return {
            "header": json.loads(header_dec),
            "payload": json.loads(payload_dec)
        }
    except Exception as e:
        raise ValueError(f"Failed parsing JWT: {str(e)}")

def test_regex_match(pattern: str, text: str) -> Dict[str, Any]:
    try:
        matches = []
        for m in re.finditer(pattern, text):
            matches.append({
                "match": m.group(),
                "start": m.start(),
                "end": m.end(),
                "groups": m.groups()
            })
        return {"matched": len(matches) > 0, "count": len(matches), "matches": matches}
    except Exception as e:
        raise ValueError(f"Invalid regular expression: {str(e)}")

def get_docker_status() -> Dict[str, Any]:
    """Queries running docker container instances."""
    try:
        proc = subprocess.run(["docker", "ps", "--format", "json"], capture_output=True, text=True, timeout=3)
        if proc.returncode == 0:
            lines = proc.stdout.strip().split("\n")
            containers = [json.loads(line) for line in lines if line]
            return {"active": True, "count": len(containers), "containers": containers}
        else:
            return {"active": False, "error": proc.stderr}
    except Exception:
        return {"active": False, "error": "Docker service is not running or is not installed in system PATH."}
