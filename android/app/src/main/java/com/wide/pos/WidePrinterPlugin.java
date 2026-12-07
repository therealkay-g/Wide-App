package com.wide.pos;

import android.Manifest;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothSocket;
import android.content.Context;
import android.content.pm.PackageManager;
import android.hardware.usb.UsbConstants;
import android.hardware.usb.UsbDevice;
import android.hardware.usb.UsbDeviceConnection;
import android.hardware.usb.UsbEndpoint;
import android.hardware.usb.UsbInterface;
import android.hardware.usb.UsbManager;
import android.os.Build;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.util.Base64;
import android.webkit.WebView;

import androidx.core.app.ActivityCompat;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@CapacitorPlugin(name = "WidePrinter")
public class WidePrinterPlugin extends Plugin {
    private static final UUID SPP_UUID = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB");
    private BluetoothSocket activeBtSocket;
    private String activeBtAddress;

    @PluginMethod
    public void discoverBluetoothPrinters(PluginCall call) {
        BluetoothAdapter adapter = BluetoothAdapter.getDefaultAdapter();
        if (adapter == null) {
            call.reject("Bluetooth indisponible sur cet appareil.");
            return;
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S &&
            ActivityCompat.checkSelfPermission(getContext(), Manifest.permission.BLUETOOTH_CONNECT) != PackageManager.PERMISSION_GRANTED) {
            call.reject("Permission BLUETOOTH_CONNECT requise.");
            return;
        }
        JSArray list = new JSArray();
        Set<BluetoothDevice> bonded = adapter.getBondedDevices();
        if (bonded != null) {
            for (BluetoothDevice dev : bonded) {
                JSObject obj = new JSObject();
                obj.put("name", dev.getName() != null ? dev.getName() : "Périphérique Bluetooth");
                obj.put("address", dev.getAddress());
                obj.put("adapterType", "escpos_bluetooth");
                list.put(obj);
            }
        }
        JSObject res = new JSObject();
        res.put("printers", list);
        call.resolve(res);
    }

    @PluginMethod
    public void connectBluetooth(PluginCall call) {
        String address = call.getString("address");
        if (address == null || address.isEmpty()) {
            call.reject("Adresse MAC Bluetooth manquante.");
            return;
        }
        try {
            disconnectInternal();
            BluetoothAdapter adapter = BluetoothAdapter.getDefaultAdapter();
            if (adapter == null) { call.reject("Bluetooth indisponible."); return; }
            BluetoothDevice device = adapter.getRemoteDevice(address);
            BluetoothSocket socket = device.createRfcommSocketToServiceRecord(SPP_UUID);
            adapter.cancelDiscovery();
            socket.connect();
            activeBtSocket = socket;
            activeBtAddress = address;
            JSObject res = new JSObject();
            res.put("connected", true);
            res.put("address", address);
            call.resolve(res);
        } catch (Exception e) {
            call.reject("Connexion Bluetooth échouée : " + e.getMessage(), e);
        }
    }

    @PluginMethod
    public void disconnect(PluginCall call) {
        disconnectInternal();
        call.resolve();
    }

    private void disconnectInternal() {
        if (activeBtSocket != null) {
            try { activeBtSocket.close(); } catch (Exception ignored) {}
            activeBtSocket = null;
            activeBtAddress = null;
        }
    }

    @PluginMethod
    public void printBluetoothRaw(PluginCall call) {
        String address = call.getString("address");
        String b64 = call.getString("dataBase64");
        if (b64 == null) { call.reject("Données ESC/POS manquantes."); return; }
        byte[] bytes = Base64.decode(b64, Base64.DEFAULT);
        try {
            if (activeBtSocket == null || !activeBtSocket.isConnected() || (address != null && !address.equals(activeBtAddress))) {
                if (address == null || address.isEmpty()) { call.reject("Imprimante Bluetooth non connectée."); return; }
                disconnectInternal();
                BluetoothAdapter adapter = BluetoothAdapter.getDefaultAdapter();
                BluetoothDevice device = adapter.getRemoteDevice(address);
                activeBtSocket = device.createRfcommSocketToServiceRecord(SPP_UUID);
                adapter.cancelDiscovery();
                activeBtSocket.connect();
                activeBtAddress = address;
            }
            OutputStream os = activeBtSocket.getOutputStream();
            os.write(bytes);
            os.flush();
            call.resolve();
        } catch (Exception e) {
            disconnectInternal();
            call.reject("Erreur impression Bluetooth : " + e.getMessage(), e);
        }
    }

    @PluginMethod
    public void discoverUsbPrinters(PluginCall call) {
        UsbManager usbManager = (UsbManager) getContext().getSystemService(Context.USB_SERVICE);
        JSArray list = new JSArray();
        if (usbManager != null) {
            Map<String, UsbDevice> devices = usbManager.getDeviceList();
            for (UsbDevice d : devices.values()) {
                JSObject obj = new JSObject();
                obj.put("name", d.getProductName() != null ? d.getProductName() : d.getDeviceName());
                obj.put("address", d.getDeviceName());
                obj.put("adapterType", "escpos_usb");
                list.put(obj);
            }
        }
        JSObject res = new JSObject();
        res.put("printers", list);
        call.resolve(res);
    }

    @PluginMethod
    public void printUsbRaw(PluginCall call) {
        String deviceName = call.getString("deviceName");
        String b64 = call.getString("dataBase64");
        if (deviceName == null || b64 == null) { call.reject("Paramètres USB manquants."); return; }
        byte[] bytes = Base64.decode(b64, Base64.DEFAULT);
        UsbManager usbManager = (UsbManager) getContext().getSystemService(Context.USB_SERVICE);
        UsbDevice target = usbManager != null ? usbManager.getDeviceList().get(deviceName) : null;
        if (target == null) { call.reject("Imprimante USB introuvable."); return; }
        if (!usbManager.hasPermission(target)) { call.reject("Permission USB non accordée."); return; }
        UsbInterface intf = target.getInterface(0);
        UsbEndpoint outEp = null;
        for (int i = 0; i < intf.getEndpointCount(); i++) {
            UsbEndpoint ep = intf.getEndpoint(i);
            if (ep.getType() == UsbConstants.USB_ENDPOINT_XFER_BULK && ep.getDirection() == UsbConstants.USB_DIR_OUT) {
                outEp = ep;
                break;
            }
        }
        if (outEp == null) { call.reject("Endpoint USB OUT introuvable."); return; }
        UsbDeviceConnection conn = usbManager.openDevice(target);
        if (conn == null) { call.reject("Impossible d'ouvrir le périphérique USB."); return; }
        try {
            conn.claimInterface(intf, true);
            int sent = conn.bulkTransfer(outEp, bytes, bytes.length, 5000);
            if (sent < 0) call.reject("Échec transfert USB.");
            else call.resolve();
        } finally {
            conn.releaseInterface(intf);
            conn.close();
        }
    }

    @PluginMethod
    public void printTcpRaw(PluginCall call) {
        String host = call.getString("host");
        int port = call.getInt("port", 9100);
        String b64 = call.getString("dataBase64");
        if (host == null || b64 == null) { call.reject("Paramètres TCP manquants."); return; }
        byte[] bytes = Base64.decode(b64, Base64.DEFAULT);
        new Thread(() -> {
            try (Socket socket = new Socket()) {
                socket.connect(new InetSocketAddress(host, port), 5000);
                OutputStream os = socket.getOutputStream();
                os.write(bytes);
                os.flush();
                call.resolve();
            } catch (Exception e) {
                call.reject("Erreur impression TCP : " + e.getMessage(), e);
            }
        }).start();
    }

    @PluginMethod
    public void printHtmlNative(PluginCall call) {
        String html = call.getString("html", "");
        getActivity().runOnUiThread(() -> {
            WebView webView = new WebView(getContext());
            webView.loadDataWithBaseURL(null, html, "text/HTML", "UTF-8", null);
            PrintManager pm = (PrintManager) getContext().getSystemService(Context.PRINT_SERVICE);
            if (pm != null) {
                pm.print("WIDE_Ticket", webView.createPrintDocumentAdapter("WIDE_Ticket"), new PrintAttributes.Builder().build());
                call.resolve();
            } else {
                call.reject("Service PrintManager indisponible.");
            }
        });
    }
}
