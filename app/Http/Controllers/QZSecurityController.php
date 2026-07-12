<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class QZSecurityController extends Controller
{
    /**
     * Return the digital certificate public key
     */
    public function certificate()
    {
        $certPath = base_path('sertif/digital-certificate.txt');
        
        if (!file_exists($certPath)) {
            return response('Certificate not found', 404);
        }
        
        $cert = file_get_contents($certPath);
        return response($cert, 200)->header('Content-Type', 'text/plain');
    }

    /**
     * Sign the request using the private key
     */
    public function sign(Request $request)
    {
        // Hindari middleware TrimStrings dari Laravel dengan mengambil raw $_GET
        $requestData = isset($_GET['request']) ? $_GET['request'] : '';
        $privateKeyPath = base_path('sertif/private-key.pem');
        
        if (!file_exists($privateKeyPath)) {
            return response('Private key not found', 404);
        }
        
        $privateKey = openssl_get_privatekey(file_get_contents($privateKeyPath));
        
        openssl_sign($requestData, $signature, $privateKey, "sha512");
        
        $base64 = base64_encode($signature);
        
        return response($base64, 200)->header('Content-Type', 'text/plain');
    }
}
