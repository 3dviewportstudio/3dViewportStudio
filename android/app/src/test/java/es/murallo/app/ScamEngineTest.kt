package es.murallo.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class ScamEngineTest {
    private fun level(s: String) = ScamEngine.analyze(s).level

    @Test fun paqueteFalso() = assertEquals(ScamEngine.Level.PELIGRO, level("Correos: Su paquete esta retenido por falta de pago de 1,79€ en tasas de aduana. Pague hoy mismo: https://correos-envio-es.top/pago"))
    @Test fun holaMama() = assertEquals(ScamEngine.Level.PELIGRO, level("Hola mama, este es mi nuevo numero, se me ha roto el movil. ¿Me puedes hacer un bizum urgente?"))
    @Test fun holaMamaVariante() = assertEquals(ScamEngine.Level.PELIGRO, level("Mamá, soy yo, me han robado el móvil, escribe a este número nuevo y hazme un bizum"))
    @Test fun bancoFalso() = assertEquals(ScamEngine.Level.PELIGRO, level("BBVA: Hemos detectado un acceso no autorizado. Su cuenta sera bloqueada en 24h. Verifique su identidad aqui: bit.ly/bbva-seguridad"))
    @Test fun pideElPin() = assertEquals(ScamEngine.Level.PELIGRO, level("Envíenos su PIN y el código SMS para desbloquear su cuenta de CaixaBank"))
    @Test fun mensajeNormal() = assertEquals(ScamEngine.Level.SEGURO, level("Hola! Mañana a las 18:00 en la puerta del cole para recoger a los niños, ¿vale?"))
    @Test fun saludoRealDeUnHijo() = assertEquals(ScamEngine.Level.SEGURO, level("Hola mamá, llego a casa sobre las nueve"))
    @Test fun codigoGoogleReal() = assertEquals(ScamEngine.Level.SEGURO, level("Tu código de verificación de Google es 482913. No lo compartas con nadie."))
    @Test fun amazonOficial() = assertEquals(ScamEngine.Level.SEGURO, level("Tu pedido de Amazon llega mañana. Sigue el envio en https://www.amazon.es/gp/your-account/order-history"))

    @Test fun cambioIban() = assertEquals(ScamEngine.Level.PELIGRO, level("Les informamos de que hemos cambiado de cuenta bancaria. A partir de ahora ingrese las facturas en ES12 3456 7890 1234 5678 9012"))
    @Test fun falsoJefe() = assertEquals(ScamEngine.Level.PELIGRO, level("Soy Marta (gerencia). Estoy en una reunión y no puedo hablar ahora. Necesito que hagas una transferencia urgente de 4.800 €. Operación confidencial."))
    @Test fun facturaNormal() = assertEquals(ScamEngine.Level.SEGURO, level("Hola, le adjunto la factura de noviembre como siempre. Cualquier duda me dice. Un saludo"))

    @Test fun textoEnormeNoCuelga() {
        val t0 = System.currentTimeMillis()
        ScamEngine.analyze("a.".repeat(60000))
        ScamEngine.analyze("a-".repeat(50000))
        assertTrue(System.currentTimeMillis() - t0 < 2000)
    }
}
