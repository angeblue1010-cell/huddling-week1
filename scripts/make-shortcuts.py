#!/usr/bin/env python3
"""자랏에서 나눠 주는 아이폰 단축어를 만든다 (docs/shortcuts.md, decisions.md D23). 맥에서만 돈다.

실행: python3 scripts/make-shortcuts.py   → public/shortcuts/*.shortcut

단축어 하나가 두 일을 한다.
- 자동화가 부르면(입력 없음): 통과 시각이 안 지났으면 가만히 있고, 지났으면 3초 화면을 연다
- 3초 화면의 '그래도 열기'가 부르면(입력 open): 1분 뒤까지 통과라고 적어 두고 앱을 연다
"""
import plistlib
import struct
import subprocess
import sys
import tempfile
import uuid
from pathlib import Path

SITE = "https://saebyeok-brake.vercel.app"
PASS_SECONDS = 60
STAMP = "yyyyMMddHHmmss"  # 늘 커지는 숫자라 크기만 견주면 된다
# 앱: (단축어 이름, 앱 이름, 앱 식별자). 단축어 이름은 파일 이름에서 정해지고 app/brake/target.ts 와 같아야 한다.
# 한글로 짓지 않는다: 파일로 받으면 자모가 풀어진 채(NFD) 저장돼, 웹에서 그 이름으로 부르면 못 찾는다 (2026-12-24 맥에서 확인)
APPS = {
    "instagram": ("Jarat-Instagram", "Instagram", "com.burbn.instagram"),
    "youtube": ("Jarat-YouTube", "YouTube", "com.google.ios.youtube"),
}
OUT = Path(__file__).resolve().parent.parent / "public" / "shortcuts"


def uid(app, name):
    return str(uuid.uuid5(uuid.NAMESPACE_URL, f"{SITE}/{app}/{name}")).upper()


def ref(output, name):
    return {"Type": "ActionOutput", "OutputUUID": output, "OutputName": name}


def attach(value):
    return {"Value": value, "WFSerializationType": "WFTextTokenAttachment"}


def text(value):
    """동작 결과 하나만 든 글자 칸"""
    return {"Value": {"string": "\ufffc", "attachmentsByRange": {"{0, 1}": value}}, "WFSerializationType": "WFTextTokenString"}


def step(identifier, **params):
    return {"WFWorkflowActionIdentifier": f"is.workflow.actions.{identifier}", "WFWorkflowActionParameters": params}


def branch(group, mode, **params):
    return step("conditional", GroupingIdentifier=group, WFControlFlowMode=mode, **params)


def build(app):
    _, app_name, bundle = APPS[app]
    u = lambda name: uid(app, name)
    file = f"/jarat-{app}.txt"
    asked, passed = u("if-open"), u("if-passed")

    def stamp(date, prefix):
        return step("format.date", UUID=u(prefix), WFDate=text(date), WFDateFormatStyle="Custom", WFDateFormat=STAMP)

    actions = [
        step("comment", WFCommentActionText="자랏이 만든 단축어예요. 앱을 열기 전에 3초 화면을 먼저 띄워요. 이름을 바꾸면 ‘그래도 열기’가 안 돼요."),
        step("date", UUID=u("now"), WFDateActionMode="Current Date"),
        # 입력을 그대로 견주면 종류를 몰라 "값을 선택하십시오" 오류가 난다. 글자로 바꾼 뒤 견준다
        step("gettext", UUID=u("input"), WFTextActionText=text({"Type": "ExtensionInput"})),
        branch(asked, 0, WFCondition=4, WFConditionalActionString="open",
               WFInput={"Type": "Variable", "Variable": attach(ref(u("input"), "텍스트"))}),
        # '그래도 열기': 1분 뒤 시각을 적어 두고 앱을 연다
        step("adjustdate", UUID=u("until"), WFDate=text(ref(u("now"), "날짜")), WFAdjustOperation="Add",
             WFDuration={"Value": {"Unit": "sec", "Magnitude": str(PASS_SECONDS)}, "WFSerializationType": "WFQuantityFieldValue"}),
        stamp(ref(u("until"), "조절된 날짜"), "until-stamp"),
        step("documentpicker.save", WFInput=attach(ref(u("until-stamp"), "포맷 지정된 날짜")), WFAskWhereToSave=False,
             WFFileDestinationPath=file, WFSaveFileOverwrite=True),
        step("openapp", WFAppIdentifier=bundle, WFSelectedApp={"BundleIdentifier": bundle, "Name": app_name}),
        branch(asked, 1),
        # 자동화: 적어 둔 시각이 아직 안 지났으면 가만히 있는다
        step("documentpicker.open", UUID=u("file"), WFGetFilePath=file, WFFileErrorIfNotFound=False),
        # 처음에는 파일이 없다. 빈 값을 견주면 아무 말 없이 멈추므로 앞에 0을 붙여 언제나 숫자가 되게 한다
        step("gettext", UUID=u("until-text"), WFTextActionText={
            "Value": {"string": "0\ufffc", "attachmentsByRange": {"{1, 1}": ref(u("file"), "파일")}}, "WFSerializationType": "WFTextTokenString"}),
        step("detect.number", UUID=u("until-number"), WFInput=attach(ref(u("until-text"), "텍스트"))),
        stamp(ref(u("now"), "날짜"), "now-stamp"),
        step("detect.number", UUID=u("now-number"), WFInput=attach(ref(u("now-stamp"), "포맷 지정된 날짜"))),
        branch(passed, 0, WFCondition=2, WFNumberValue=attach(ref(u("now-number"), "숫자")),
               WFInput={"Type": "Variable", "Variable": attach(ref(u("until-number"), "숫자"))}),
        step("nothing"),
        branch(passed, 1),
        step("openurl", WFInput=f"{SITE}/brake?app={app}&via=jarat"),
        branch(passed, 2, UUID=u("end-passed")),
        branch(asked, 2, UUID=u("end-open")),
    ]
    return {
        "WFWorkflowActions": actions,
        "WFWorkflowClientVersion": "2700.0.4",
        "WFWorkflowMinimumClientVersion": 900,
        "WFWorkflowMinimumClientVersionString": "900",
        "WFWorkflowIcon": {"WFWorkflowIconGlyphNumber": 59511, "WFWorkflowIconStartColor": 463140863},
        "WFWorkflowImportQuestions": [],
        "WFWorkflowInputContentItemClasses": ["WFStringContentItem"],
        "WFWorkflowOutputContentItemClasses": [],
        "WFWorkflowHasShortcutInputVariables": True,
        "WFWorkflowHasOutputFallback": False,
        "WFWorkflowTypes": [],
    }


def signed_actions(path, tmp):
    """서명된 단축어를 풀어 속 동작을 꺼낸다"""
    data = path.read_bytes()
    size = struct.unpack("<I", data[8:12])[0]
    (tmp / "leaf.der").write_bytes(plistlib.loads(data[12 : 12 + size])["SigningCertificateChain"][0])
    run = lambda *cmd: subprocess.run(cmd, check=True, capture_output=True).stdout
    (tmp / "pub.pem").write_bytes(run("openssl", "x509", "-inform", "der", "-in", str(tmp / "leaf.der"), "-pubkey", "-noout"))
    run("aea", "decrypt", "-i", str(path), "-o", str(tmp / "a.aar"), "-sign-pub", str(tmp / "pub.pem"))
    (tmp / "x").mkdir()
    run("aa", "extract", "-i", str(tmp / "a.aar"), "-d", str(tmp / "x"))
    return plistlib.loads(next((tmp / "x").rglob("*.wflow")).read_bytes())["WFWorkflowActions"]


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for app, (name, *_) in APPS.items():
        shortcut = build(app)
        with tempfile.TemporaryDirectory() as folder:
            tmp = Path(folder)
            raw, signed = tmp / f"{name}.shortcut", tmp / "signed.shortcut"
            raw.write_bytes(plistlib.dumps(shortcut, fmt=plistlib.FMT_BINARY))
            # anyone: 누구나 받을 수 있게 애플 서버에서 서명한다
            try:
                done = subprocess.run(["shortcuts", "sign", "--mode", "anyone", "--input", str(raw), "--output", str(signed)],
                                      capture_output=True, text=True, timeout=25)
            except subprocess.TimeoutExpired:
                sys.exit(f"{name} 서명 실패: 애플 서버가 답하지 않아요. 잠시 뒤 다시 실행하세요")
            if done.returncode:
                sys.exit(f"{name} 서명 실패: {done.stderr.strip()}")
            # 서명을 동시에 여러 개 돌리면 다른 단축어의 내용이 들어올 때가 있다 (2026-12-24 확인). 맞는지 보고 나서 내보낸다
            if signed_actions(signed, tmp) != shortcut["WFWorkflowActions"]:
                sys.exit(f"{name} 서명 실패: 서명된 내용이 만든 것과 달라요. 하나씩 다시 실행하세요")
            (OUT / f"{name}.shortcut").write_bytes(signed.read_bytes())
        print(f"public/shortcuts/{name}.shortcut")


if __name__ == "__main__":
    main()
