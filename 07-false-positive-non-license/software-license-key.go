// Commercial software activation. "License" here is a paid product license
// key (like a serial number), not a copyright/open-source license.

package main

import "fmt"

type License struct {
	Key       string
	ExpiresAt string
}

func ValidateLicense(l License) bool {
	return l.Key != "" && l.ExpiresAt != ""
}

func main() {
	l := License{Key: "XXXX-YYYY-ZZZZ", ExpiresAt: "2027-01-01"}
	fmt.Println("license valid:", ValidateLicense(l))
}
