import os
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'
import tensorflow as tf
from tensorflow.keras import layers, models
import matplotlib.pyplot as plt

def train_model(dataset_dir, epochs=10, batch_size=32, img_height=224, img_width=224):
    print(f"Loading dataset from {dataset_dir}...")
    
    # We load the data directly from the train directory. We'll use a 20% validation split from train data.
    train_dir = os.path.join(dataset_dir, 'train')
    
    train_ds = tf.keras.utils.image_dataset_from_directory(
        train_dir,
        validation_split=0.2,
        subset="training",
        seed=123,
        image_size=(img_height, img_width),
        batch_size=batch_size
    )
    
    val_ds = tf.keras.utils.image_dataset_from_directory(
        train_dir,
        validation_split=0.2,
        subset="validation",
        seed=123,
        image_size=(img_height, img_width),
        batch_size=batch_size
    )
    
    class_names = train_ds.class_names
    print(f"Class names found: {class_names}")
    # The output will be index 0 or 1. e.g. 'defect', 'good'
    
    # Optimize dataset performance
    AUTOTUNE = tf.data.AUTOTUNE
    train_ds = train_ds.cache().shuffle(1000).prefetch(buffer_size=AUTOTUNE)
    val_ds = val_ds.cache().prefetch(buffer_size=AUTOTUNE)

    # Build a simple CNN model
    num_classes = len(class_names)
    
    model = models.Sequential([
        layers.Rescaling(1./255, input_shape=(img_height, img_width, 3)),
        layers.Conv2D(16, 3, padding='same', activation='relu'),
        layers.MaxPooling2D(),
        layers.Conv2D(32, 3, padding='same', activation='relu'),
        layers.MaxPooling2D(),
        layers.Conv2D(64, 3, padding='same', activation='relu'),
        layers.MaxPooling2D(),
        layers.Flatten(),
        layers.Dense(128, activation='relu'),
        layers.Dense(num_classes, activation='softmax')
    ])

    model.compile(optimizer='adam',
                  loss=tf.keras.losses.SparseCategoricalCrossentropy(from_logits=False),
                  metrics=['accuracy'])

    print("Starting training...")
    history = model.fit(
        train_ds,
        validation_data=val_ds,
        epochs=epochs
    )

    model_path = 'fabric_defect_model.h5'
    model.save(model_path)
    print(f"Training complete! Model saved to {model_path}")
    
    # Analyze and print final validation accuracy
    val_acc = history.history['val_accuracy'][-1]
    print(f"Final Validation Accuracy: {val_acc*100:.2f}%")
    
    return model_path

if __name__ == "__main__":
    dataset_path = r"d:\FDD\dataset"
    train_model(dataset_path, epochs=5)
