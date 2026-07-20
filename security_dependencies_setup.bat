@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

echo ===================================================================
echo  security_dependencies_setup.bat
echo  Cai dat dependency truoc khi chay Trivy scan (vuln + license)
echo  cho trivy-test-repo (TC74-TC81)
echo ===================================================================
echo.

REM -------------------------------------------------------------------
REM Root npm project (TC74, TC75, TC76, TC77, TC80, TC81)
REM Da kiem chung: Trivy doc CVE + license truc tiep tu package-lock.json,
REM KHONG can node_modules ton tai de hoat dong dung (test bang cach xoa
REM han node_modules va scan lai, ket qua khong doi: 40 CVE, 55 license).
REM Van chay npm install o day vi:
REM   1) Neu package-lock.json chua ton tai (fresh clone), day la buoc
REM      duy nhat sinh ra no.
REM   2) Cac tool khac trong bo test suite nay (vd ScanCode, xem
REM      03_tool_detection_testcases.md TD-008) THUC SU can node_modules
REM      that de doc license chinh xac tren he sinh thai npm.
echo [1/2] npm install (root project)...
call npm install
if errorlevel 1 (
    echo [ERROR] npm install that bai.
    exit /b 1
)
echo.

REM -------------------------------------------------------------------
REM pnpm project (TC78) - BAT BUOC cho Trivy license detection
REM Da kiem chung: neu KHONG chay pnpm install truoc, Trivy van phat hien
REM CVE binh thuong (doc tu pnpm-lock.yaml), nhung finding license
REM (Class=license) cho pnpm-project se BIEN MAT HOAN TOAN khoi output
REM (khong phai loi, chi la khong co entry nao) - khac voi npm o tren.
REM Dung --ignore-scripts dung theo pre-step da quy dinh o Technical Spec Sec7.3.
echo [2/2] pnpm install --ignore-scripts (pnpm-project)...
pushd pnpm-project
call pnpm install --ignore-scripts
if errorlevel 1 (
    echo [ERROR] pnpm install that bai.
    popd
    exit /b 1
)
popd
echo.

REM -------------------------------------------------------------------
REM Maven project (TC79) - KHONG can buoc nao.
REM Da kiem chung: Trivy doc truc tiep pom.xml, khong can `mvn install`
REM hay tai jar ve local (~/.m2) de phat hien CVE hoac license.

echo Hoan tat. Co the chay Trivy:
echo   trivy fs --scanners vuln,license --include-dev-deps --license-full --format json --output trivy_output_root.json .
echo   trivy fs --scanners vuln,license --license-full --format json --output trivy_output_pnpm.json pnpm-project/
echo   trivy fs --scanners vuln,license --license-full --format json --output trivy_output_maven.json maven-project/

endlocal
