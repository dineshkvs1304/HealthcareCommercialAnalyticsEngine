import sys
import requests


BASE_URL = "http://127.0.0.1:8000"


ENDPOINTS = [
    "/",
    "/health",
    "/dashboard-summary",
    "/monthly-sales",
    "/sales-trend",
    "/top-products",
    "/revenue-by-product",
    "/revenue-by-territory",
    "/top-doctors",
    "/top-territories",
    "/hospital-performance",
    "/product-performance",
    "/campaign-performance",
    "/revenue-forecast?months=3",
    "/revenue-forecast?months=6",
    "/revenue-forecast?months=12",
]


def test_endpoint(endpoint):
    url = f"{BASE_URL}{endpoint}"

    try:
        response = requests.get(
            url,
            timeout=120
        )

        if response.status_code == 200:
            print(
                f"[PASS] {endpoint} "
                f"-> {response.status_code}"
            )

            return True

        print(
            f"[FAIL] {endpoint} "
            f"-> {response.status_code}"
        )

        print(
            response.text[:500]
        )

        return False

    except requests.RequestException as error:
        print(
            f"[ERROR] {endpoint} "
            f"-> {error}"
        )

        return False


def main():

    print()
    print("=" * 70)
    print(
        "HEALTHCARE COMMERCIAL ANALYTICS ENGINE"
    )
    print(
        "API SMOKE TEST"
    )
    print("=" * 70)
    print()


    passed = 0
    failed = 0


    for endpoint in ENDPOINTS:

        success = test_endpoint(
            endpoint
        )

        if success:
            passed += 1
        else:
            failed += 1


    print()
    print("=" * 70)
    print("TEST SUMMARY")
    print("=" * 70)

    print(
        f"Total Tests : {len(ENDPOINTS)}"
    )

    print(
        f"Passed      : {passed}"
    )

    print(
        f"Failed      : {failed}"
    )

    print("=" * 70)


    if failed > 0:

        print()
        print(
            "RESULT: API validation failed."
        )

        sys.exit(1)


    print()
    print(
        "RESULT: All API endpoints passed."
    )

    sys.exit(0)


if __name__ == "__main__":
    main()