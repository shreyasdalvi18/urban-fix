
package com.urbanfix.api.service;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

import javax.imageio.ImageIO;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ComplaintPhotoStorageService {

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024;

    private final Path uploadDirectory;

    public ComplaintPhotoStorageService(
        @Value("${app.upload-dir:uploads}") String uploadDir
    ) {
        this.uploadDirectory = Path.of(uploadDir)
            .toAbsolutePath()
            .normalize();
    }

    public String save(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Please select a photo"
            );
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ResponseStatusException(
                HttpStatus.PAYLOAD_TOO_LARGE,
                "Photo must be 5 MB or smaller"
            );
        }

        String contentType = file.getContentType();

        String extension;

        if ("image/jpeg".equalsIgnoreCase(contentType)) {
            extension = ".jpg";
        } else if ("image/png".equalsIgnoreCase(contentType)) {
            extension = ".png";
        } else {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Only JPEG and PNG photos are allowed"
            );
        }

        try {
            byte[] bytes = file.getBytes();

            var image = ImageIO.read(new ByteArrayInputStream(bytes));

            if (image == null
                || image.getWidth() > 6000
                || image.getHeight() > 6000) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid or unsupported image"
                );
            }

            Files.createDirectories(uploadDirectory);

            String filename = UUID.randomUUID() + extension;
            Path destination = uploadDirectory.resolve(filename).normalize();

            if (!destination.startsWith(uploadDirectory)) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Invalid file path"
                );
            }

            Files.copy(
                new ByteArrayInputStream(bytes),
                destination,
                StandardCopyOption.REPLACE_EXISTING
            );

            return filename;

        } catch (ResponseStatusException ex) {
            throw ex;
        } catch (IOException ex) {
            throw new ResponseStatusException(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Could not save photo"
            );
        }
    }

    public Path load(String filename) {
        Path file = uploadDirectory.resolve(filename).normalize();

        if (!file.startsWith(uploadDirectory) || !Files.isRegularFile(file)) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Photo not found"
            );
        }

        return file;
    }

    public void delete(String filename) {
        if (filename == null) {
            return;
        }

        try {
            Files.deleteIfExists(load(filename));
        } catch (IOException | ResponseStatusException ignored) {
            // Cleanup must not interrupt complaint operations.
        }
    }
}
